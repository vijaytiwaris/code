'use strict';

const http = require('http');
const { spawn } = require('child_process');
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const PORT = parseInt(process.env.SANDBOX_PORT || '4017', 10);
const MAX_TIME_LIMIT_MS = 10000;
const MAX_OUTPUT_BYTES = 1024 * 1024; // 1MB
const MAX_BODY_BYTES = 2 * 1024 * 1024; // 2MB

/**
 * Run a child process with strict timeout, stripped env, and output caps.
 */
function runProcess(command, args, options) {
  return new Promise((resolve) => {
    const startTime = Date.now();
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    let outputExceeded = false;
    let settled = false;

    const child = spawn(command, args, {
      cwd: options.cwd,
      env: {
        PATH: '/usr/local/bin:/usr/bin:/bin',
        HOME: options.cwd,
        PYTHONDONTWRITEBYTECODE: '1',
      },
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, options.timeout);

    if (options.input !== undefined && options.input !== null) {
      child.stdin.write(options.input);
    }
    child.stdin.end();

    child.stdout.on('data', (chunk) => {
      if (stdout.length + chunk.length > MAX_OUTPUT_BYTES) {
        outputExceeded = true;
        child.kill('SIGKILL');
        return;
      }
      stdout += chunk.toString('utf8');
    });

    child.stderr.on('data', (chunk) => {
      if (stderr.length + chunk.length > MAX_OUTPUT_BYTES) {
        outputExceeded = true;
        child.kill('SIGKILL');
        return;
      }
      stderr += chunk.toString('utf8');
    });

    child.on('error', (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({
        success: false,
        output: stdout.trim(),
        error: err.message || 'Process spawn failed',
        executionTime: Date.now() - startTime,
      });
    });

    child.on('close', (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      const executionTime = Date.now() - startTime;

      if (timedOut) {
        return resolve({
          success: false,
          output: stdout.trim(),
          error: 'Time limit exceeded',
          executionTime,
        });
      }

      if (outputExceeded) {
        return resolve({
          success: false,
          output: stdout.trim(),
          error: 'Output limit exceeded (max 1MB)',
          executionTime,
        });
      }

      const trimmedOut = stdout.trim();
      const trimmedErr = stderr.trim();

      if (code !== 0) {
        return resolve({
          success: false,
          output: trimmedOut,
          error: trimmedErr || `Process exited with code ${code}`,
          executionTime,
        });
      }

      return resolve({
        success: true,
        output: trimmedOut,
        error: trimmedErr || undefined,
        executionTime,
      });
    });
  });
}

async function executePayload({ code, language, input = '', timeLimit = 5000 }) {
  const safeTimeout = Math.min(Math.max(Number(timeLimit) || 5000, 500), MAX_TIME_LIMIT_MS);
  const lang = String(language || '').trim().toLowerCase();
  const runId = crypto.randomUUID();
  const workDir = path.join('/tmp', `run_${runId}`);

  await fs.mkdir(workDir, { recursive: true });

  try {
    if (lang === 'python' || lang === 'python3' || lang === 'py') {
      const filePath = path.join(workDir, 'main.py');
      await fs.writeFile(filePath, code, 'utf8');
      return await runProcess('python3', [filePath], {
        cwd: workDir,
        input,
        timeout: safeTimeout,
      });
    }

    if (lang === 'javascript' || lang === 'js' || lang === 'node') {
      const filePath = path.join(workDir, 'main.js');
      await fs.writeFile(filePath, code, 'utf8');
      return await runProcess('node', ['--max-old-space-size=128', filePath], {
        cwd: workDir,
        input,
        timeout: safeTimeout,
      });
    }

    if (lang === 'c++' || lang === 'cpp') {
      const srcPath = path.join(workDir, 'main.cpp');
      const binPath = path.join(workDir, 'main');
      await fs.writeFile(srcPath, code, 'utf8');

      const compileRes = await runProcess('g++', ['-O2', '-std=c++17', srcPath, '-o', binPath], {
        cwd: workDir,
        input: '',
        timeout: 8000,
      });

      if (!compileRes.success) {
        return {
          success: false,
          output: '',
          error: `Compilation Error: ${compileRes.error || 'Failed to compile C++'}`,
          executionTime: compileRes.executionTime,
        };
      }

      return await runProcess(binPath, [], {
        cwd: workDir,
        input,
        timeout: safeTimeout,
      });
    }

    return {
      success: false,
      error: `Unsupported language in sandbox: ${language}`,
      executionTime: 0,
    };
  } finally {
    await fs.rm(workDir, { recursive: true, force: true }).catch(() => {});
  }
}

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', runtimes: ['python3', 'node', 'g++'] }));
    return;
  }

  if (req.method === 'POST' && req.url === '/execute') {
    let body = '';
    let size = 0;

    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        res.writeHead(413, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, error: 'Payload too large' }));
        req.destroy();
        return;
      }
      body += chunk.toString('utf8');
    });

    req.on('end', async () => {
      try {
        const parsed = JSON.parse(body || '{}');
        if (!parsed.code || !parsed.language) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: false, error: 'code and language are required' }));
          return;
        }
        const result = await executePayload(parsed);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, error: err.message || 'Sandbox error' }));
      }
    });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ success: false, error: 'Not found' }));
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Sandbox runner listening on port ${PORT}`);
});

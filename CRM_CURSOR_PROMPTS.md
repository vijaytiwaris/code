# 🤖 CRM Development - Complete Cursor AI Prompts

Yeh file mein CRM project ke liye complete Cursor AI prompts hain. Har prompt detailed instructions ke sath hai jo `project.md` aur `crm1.sql` ko follow karta hai.

---

## 📋 IMPORTANT INSTRUCTIONS FOR CURSOR AI

### 🎯 CRITICAL RULES

1. **ALWAYS FOLLOW `crm1.sql` SCHEMA**
   - Database schema `server/scripts/database/crm1.sql` file se follow karo
   - Table names, column names, data types exactly match karo
   - Foreign keys, constraints, indexes exactly follow karo
   - Schema structure: `users`, `client`, `staff`, `admin` - exactly as defined

2. **FOLLOW `project.md` DEVELOPMENT ORDER**
   - Steps ko order mein follow karo (Step 1, Step 2, etc.)
   - Dependencies check karo before starting each step
   - Har step complete karo before next step

3. **DATABASE NAMING CONVENTIONS**
   - Table names: snake_case with schema prefix (e.g., `client.customers`, `staff.staff`)
   - Column names: snake_case (e.g., `customer_number`, `staff_id`)
   - Application code: camelCase (e.g., `customerNumber`, `staffId`)
   - Transform snake_case ↔ camelCase in models/repositories

4. **CODE PATTERNS**
   - Follow existing project structure and patterns
   - Use TypeScript strict mode
   - Parameterized queries (SQL injection protection)
   - Proper error handling
   - Use existing middleware, services, controllers patterns

---

## 📋 PHASE 1: DATABASE SETUP & AUTHENTICATION

### Prompt 1.1: Database Schema Setup

```
Setup PostgreSQL database schema following crm1.sql:

1. Verify database connection in `server/src/config/database.ts`:
   - PostgreSQL connection pool
   - Connection string from environment variables
   - Error handling for connection failures

2. Create database migration script:
   - Read `server/scripts/database/crm1.sql` file
   - Execute schema creation in correct order:
     * Step 1: Extensions (pgcrypto, uuid-ossp, pg_trgm, btree_gin)
     * Step 1A: Create schemas (users, client, staff, admin)
     * Step 2: Global functions (update_updated_at_column)
     * Step 3: Users schema tables
     * Step 4: Staff schema tables
     * Step 5: Client schema tables
     * Step 6: Admin schema tables
     * Continue with all steps from crm1.sql

3. Create `server/src/scripts/setupDatabase.ts`:
   - Read and execute crm1.sql
   - Check if tables already exist (idempotent)
   - Log progress for each step
   - Handle errors gracefully

4. Verify schema creation:
   - Check all schemas exist (users, client, staff, admin)
   - Verify key tables exist
   - Test database connection

IMPORTANT: Follow crm1.sql exactly - table names, columns, constraints, foreign keys must match exactly.
```

---

### Prompt 1.2: User Authentication - Backend

```
Create user authentication system following crm1.sql schema:

1. Create `server/src/types/users.ts`:
   - UserCredentials interface (from users.users_credentials table)
   - UserAccountInfo interface (from users.users_account_info table)
   - UserLoggingDetails interface (from users.users_logging_details table)
   - UserToken interface (from users.user_tokens table)
   - RefreshToken interface (from users.refresh_tokens table)
   - Transform snake_case to camelCase (e.g., user_id → userId, created_at → createdAt)
   - AccountType: 'client' | 'staff' | 'admin'
   - AccountStatus: 'active' | 'suspended' | 'deleted' | 'pending'

2. Create `server/src/models/User.ts`:
   - Transform database rows (snake_case) to application objects (camelCase)
   - Transform application objects to database format
   - Follow existing model pattern

3. Create `server/src/repositories/userRepository.ts`:
   - createCredentials(data: CreateCredentialsData): Promise<UserCredentials>
   - getCredentialsByUsername(username: string): Promise<UserCredentials | null>
   - getCredentialsByEmail(email: string): Promise<UserCredentials | null>
   - getCredentialsById(id: string): Promise<UserCredentials | null>
   - updatePassword(userId: string, passwordHash: string): Promise<void>
   - incrementFailedAttempts(userId: string): Promise<void>
   - lockAccount(userId: string, until: Date): Promise<void>
   - unlockAccount(userId: string): Promise<void>
   - createAccountInfo(data: CreateAccountInfoData): Promise<UserAccountInfo>
   - getAccountInfoByUserId(userId: string): Promise<UserAccountInfo | null>
   - updateAccountInfo(userId: string, data: UpdateAccountInfoData): Promise<UserAccountInfo>
   - logLogin(data: CreateLoggingData): Promise<UserLoggingDetails>
   - logLogout(logId: string, logoutAt: Date): Promise<void>
   - Use parameterized queries
   - Follow crm1.sql table structure exactly

4. Create `server/src/services/authService.ts`:
   - register(data: RegisterData): Promise<{ user: UserAccountInfo, credentials: UserCredentials }>
   - login(username: string, password: string, ipAddress?: string, userAgent?: string): Promise<{ user: UserAccountInfo, accessToken: string, refreshToken: string }>
   - logout(refreshToken: string): Promise<void>
   - refreshAccessToken(refreshToken: string): Promise<string>
   - verifyEmail(token: string): Promise<void>
   - requestPasswordReset(email: string): Promise<void>
   - resetPassword(token: string, newPassword: string): Promise<void>
   - Check account lock status
   - Hash passwords using bcrypt
   - Generate JWT tokens
   - Handle failed login attempts (lock after 5 attempts)

5. Create `server/src/controllers/authController.ts`:
   - POST /api/auth/register - Register new user
   - POST /api/auth/login - Login user
   - POST /api/auth/logout - Logout user
   - POST /api/auth/refresh - Refresh access token
   - POST /api/auth/verify-email - Verify email
   - POST /api/auth/forgot-password - Request password reset
   - POST /api/auth/reset-password - Reset password
   - Use existing response format (success, data, message)
   - Handle errors with proper status codes

6. Create `server/src/middleware/authenticateToken.ts`:
   - Verify JWT token
   - Attach user to request object
   - Handle token expiration

7. Create `server/src/routes/auth.ts`:
   - Mount auth routes
   - Apply middleware where needed

8. Register routes in `server/src/app.ts`

IMPORTANT: Follow users.users_credentials, users.users_account_info, users.users_logging_details, users.user_tokens, users.refresh_tokens tables from crm1.sql exactly.
```

---

### Prompt 1.3: User Authentication - Frontend

```
Create user authentication UI:

1. Create `frontend/src/types/users.ts`:
   - UserCredentials, UserAccountInfo interfaces (matching backend)
   - RegisterData, LoginData interfaces
   - Transform camelCase from backend

2. Create `frontend/src/services/authService.ts`:
   - register(data: RegisterData): Promise<ApiResponse<{ user: UserAccountInfo }>>
   - login(data: LoginData): Promise<ApiResponse<{ user: UserAccountInfo, accessToken: string }>>
   - logout(): Promise<ApiResponse<void>>
   - refreshToken(): Promise<ApiResponse<{ accessToken: string }>>
   - verifyEmail(token: string): Promise<ApiResponse<void>>
   - forgotPassword(email: string): Promise<ApiResponse<void>>
   - resetPassword(token: string, password: string): Promise<ApiResponse<void>>
   - Use existing apiService from frontend/src/services/api.ts
   - Store tokens in localStorage/sessionStorage
   - Add token to request headers automatically

3. Create `frontend/src/contexts/AuthContext.tsx`:
   - Auth state management
   - User data, isAuthenticated, isLoading
   - Login, logout, register functions
   - Auto-refresh token logic

4. Create `frontend/src/pages/Login/Login.tsx`:
   - Login form (username/email, password)
   - Remember me checkbox
   - Forgot password link
   - Error handling
   - Use React Hook Form
   - Redirect after successful login

5. Create `frontend/src/pages/Register/Register.tsx`:
   - Registration form:
     * Username (min 3 chars)
     * Email
     * Password (with strength indicator)
     * Confirm password
     * First name, last name
     * Account type (client/staff/admin) - dropdown
   - Form validation
   - Success message with email verification notice

6. Create `frontend/src/pages/ForgotPassword/ForgotPassword.tsx`:
   - Email input form
   - Success message

7. Create `frontend/src/pages/ResetPassword/ResetPassword.tsx`:
   - Token from URL params
   - New password form
   - Confirm password

8. Create `frontend/src/components/ProtectedRoute.tsx`:
   - Protect routes requiring authentication
   - Redirect to login if not authenticated

9. Add routes in `frontend/src/App.tsx`:
   - /login, /register, /forgot-password, /reset-password
   - Protected routes wrapper

10. Update navigation to show login/logout based on auth state
```

---

## 📋 PHASE 2: STAFF MANAGEMENT

### Prompt 2.1: Staff Management - Backend

```
Create staff management system following crm1.sql schema:

1. Create `server/src/types/staff.ts`:
   - Department interface (from staff.departments table)
   - Role interface (from staff.roles table)
   - Staff interface (from staff.staff table)
   - StaffWorkPlan interface (from staff.staff_work_plan table)
   - Transform snake_case to camelCase
   - Follow crm1.sql column names exactly

2. Create `server/src/models/Staff.ts`:
   - Transform database rows to application objects
   - Transform application objects to database format
   - Handle JSONB work_plan field

3. Create `server/src/repositories/departmentRepository.ts`:
   - getAll(): Promise<Department[]>
   - getById(id: string): Promise<Department | null>
   - create(data: CreateDepartmentData): Promise<Department>
   - update(id: string, data: UpdateDepartmentData): Promise<Department>
   - softDelete(id: string): Promise<void>
   - Use parameterized queries
   - Filter deleted_at IS NULL

4. Create `server/src/repositories/roleRepository.ts`:
   - getAll(): Promise<Role[]>
   - getById(id: string): Promise<Role | null>
   - getByType(roleType: string): Promise<Role[]>
   - create(data: CreateRoleData): Promise<Role>
   - update(id: string, data: UpdateRoleData): Promise<Role>
   - softDelete(id: string): Promise<void>

5. Create `server/src/repositories/staffRepository.ts`:
   - getAll(filters?: StaffFilters): Promise<Staff[]>
   - getById(id: string): Promise<Staff | null>
   - getByUserId(userId: string): Promise<Staff | null>
   - getByStaffNumber(staffNumber: string): Promise<Staff | null>
   - create(data: CreateStaffData): Promise<Staff>
   - update(id: string, data: UpdateStaffData): Promise<Staff>
   - softDelete(id: string): Promise<void>
   - Auto-generate staff_number if not provided
   - Link to users.users_credentials via user_id
   - Follow staff.staff table structure exactly

6. Create `server/src/repositories/staffWorkPlanRepository.ts`:
   - getByStaffId(staffId: string): Promise<StaffWorkPlan | null>
   - createOrUpdate(staffId: string, workPlan: JSONB): Promise<StaffWorkPlan>
   - Update work_plan JSONB field

7. Create `server/src/services/staffService.ts`:
   - getAllStaff(filters?: StaffFilters): Promise<Staff[]>
   - getStaffById(id: string): Promise<Staff>
   - getStaffByUserId(userId: string): Promise<Staff>
   - createStaff(data: CreateStaffData): Promise<Staff>
   - updateStaff(id: string, data: UpdateStaffData): Promise<Staff>
   - deleteStaff(id: string): Promise<void>
   - Validate user_id exists in users.users_credentials
   - Validate role_id and department_id exist
   - Auto-generate staff_number using format from crm1.sql

8. Create `server/src/services/departmentService.ts`:
   - getAllDepartments(): Promise<Department[]>
   - getDepartmentById(id: string): Promise<Department>
   - createDepartment(data: CreateDepartmentData): Promise<Department>
   - updateDepartment(id: string, data: UpdateDepartmentData): Promise<Department>
   - deleteDepartment(id: string): Promise<void>

9. Create `server/src/services/roleService.ts`:
   - getAllRoles(): Promise<Role[]>
   - getRoleById(id: string): Promise<Role>
   - getRolesByType(roleType: string): Promise<Role[]>
   - createRole(data: CreateRoleData): Promise<Role>
   - updateRole(id: string, data: UpdateRoleData): Promise<Role>
   - deleteRole(id: string): Promise<void>

10. Create `server/src/controllers/staffController.ts`:
    - GET /api/staff - Get all staff (with filters)
    - GET /api/staff/:id - Get staff by ID
    - GET /api/staff/user/:userId - Get staff by user ID
    - POST /api/staff - Create staff (admin only)
    - PUT /api/staff/:id - Update staff
    - DELETE /api/staff/:id - Soft delete staff

11. Create `server/src/controllers/departmentController.ts`:
    - GET /api/departments - Get all departments
    - GET /api/departments/:id - Get department by ID
    - POST /api/departments - Create department (admin only)
    - PUT /api/departments/:id - Update department
    - DELETE /api/departments/:id - Soft delete department

12. Create `server/src/controllers/roleController.ts`:
    - GET /api/roles - Get all roles
    - GET /api/roles/:id - Get role by ID
    - GET /api/roles/type/:type - Get roles by type
    - POST /api/roles - Create role (admin only)
    - PUT /api/roles/:id - Update role
    - DELETE /api/roles/:id - Soft delete role

13. Create routes and register in app.ts

IMPORTANT: Follow staff.departments, staff.roles, staff.staff, staff.staff_work_plan tables from crm1.sql exactly. Column names, foreign keys, constraints must match.
```

---

### Prompt 2.2: Staff Management - Frontend

```
Create staff management UI:

1. Create `frontend/src/types/staff.ts`:
   - Department, Role, Staff, StaffWorkPlan interfaces (matching backend)

2. Create `frontend/src/services/staffService.ts`:
   - getAllStaff(filters?: StaffFilters): Promise<ApiResponse<Staff[]>>
   - getStaffById(id: string): Promise<ApiResponse<Staff>>
   - createStaff(data: CreateStaffData): Promise<ApiResponse<Staff>>
   - updateStaff(id: string, data: UpdateStaffData): Promise<ApiResponse<Staff>>
   - deleteStaff(id: string): Promise<ApiResponse<void>>

3. Create `frontend/src/services/departmentService.ts`:
   - getAllDepartments(): Promise<ApiResponse<Department[]>>
   - createDepartment(data: CreateDepartmentData): Promise<ApiResponse<Department>>
   - updateDepartment(id: string, data: UpdateDepartmentData): Promise<ApiResponse<Department>>
   - deleteDepartment(id: string): Promise<ApiResponse<void>>

4. Create `frontend/src/services/roleService.ts`:
   - getAllRoles(): Promise<ApiResponse<Role[]>>
   - getRolesByType(type: string): Promise<ApiResponse<Role[]>>

5. Create `frontend/src/pages/Staff/StaffList.tsx`:
   - Staff list table with columns:
     * Staff Number
     * Name
     * Email
     * Phone
     * Department
     * Role
     * Status (Active/Inactive)
   - Search and filter functionality
   - Add/Edit/Delete actions
   - Pagination

6. Create `frontend/src/pages/Staff/StaffForm.tsx`:
   - Staff creation/editing form:
     * User selection (dropdown from users)
     * Staff Number (auto-generated, editable)
     * Role (dropdown from roles)
     * Department (dropdown from departments)
     * Language
     * Staff Name
     * Phone
     * Email
     * Address
     * Birthday
     * Timezone
     * Appointment Availability (checkbox)
     * Google Calendar settings
   - Form validation
   - Use React Hook Form

7. Create `frontend/src/pages/Departments/DepartmentList.tsx`:
   - Department list
   - Add/Edit/Delete departments

8. Create `frontend/src/pages/Roles/RoleList.tsx`:
   - Role list
   - Add/Edit/Delete roles

9. Add routes in App.tsx:
   - /staff, /staff/new, /staff/:id/edit
   - /departments, /roles
```

---

## 📋 PHASE 3: CUSTOMER MANAGEMENT

### Prompt 3.1: Customer Management - Backend

```
Create customer management system following crm1.sql schema:

1. Create `server/src/types/customers.ts`:
   - CustomerGroup interface (from client.customer_groups table)
   - Customer interface (from client.customers table)
   - Contact interface (from client.contacts table)
   - Transform snake_case to camelCase
   - Follow crm1.sql column names exactly

2. Create `server/src/models/Customer.ts`:
   - Transform database rows to application objects
   - Transform application objects to database format
   - Handle all address fields (billing, shipping)

3. Create `server/src/repositories/customerGroupRepository.ts`:
   - getAll(): Promise<CustomerGroup[]>
   - getById(id: string): Promise<CustomerGroup | null>
   - create(data: CreateCustomerGroupData): Promise<CustomerGroup>
   - update(id: string, data: UpdateCustomerGroupData): Promise<CustomerGroup>
   - softDelete(id: string): Promise<void>

4. Create `server/src/repositories/customerRepository.ts`:
   - getAll(filters?: CustomerFilters): Promise<Customer[]>
   - getById(id: string): Promise<Customer | null>
   - getByCustomerNumber(customerNumber: string): Promise<Customer | null>
   - create(data: CreateCustomerData): Promise<Customer>
   - update(id: string, data: UpdateCustomerData): Promise<Customer>
   - softDelete(id: string): Promise<void>
   - Search by name, company, email (full-text search)
   - Auto-generate customer_number using function from crm1.sql
   - Follow client.customers table structure exactly:
     * customer_number (unique, auto-generated)
     * type, staff_id, group_id
     * company, namesurname
     * taxoffice, taxnumber, ssn, executive
     * address fields (billing_street, billing_city, etc.)
     * shipping fields (shipping_street, shipping_city, etc.)
     * latitude, longitude
     * phone, fax, email, web
     * risk, customer_status_id
     * default_payment_method

5. Create `server/src/repositories/contactRepository.ts`:
   - getByCustomerId(customerId: string): Promise<Contact[]>
   - getById(id: string): Promise<Contact | null>
   - create(data: CreateContactData): Promise<Contact>
   - update(id: string, data: UpdateContactData): Promise<Contact>
   - softDelete(id: string): Promise<void>
   - Mark primary contact
   - Follow client.contacts table structure exactly

6. Create `server/src/services/customerService.ts`:
   - getAllCustomers(filters?: CustomerFilters): Promise<Customer[]>
   - getCustomerById(id: string): Promise<Customer>
   - getCustomerByNumber(customerNumber: string): Promise<Customer>
   - createCustomer(data: CreateCustomerData): Promise<Customer>
   - updateCustomer(id: string, data: UpdateCustomerData): Promise<Customer>
   - deleteCustomer(id: string): Promise<void>
   - searchCustomers(query: string): Promise<Customer[]>
   - Validate staff_id exists in staff.staff
   - Validate group_id exists in client.customer_groups
   - Use generate_customer_number function from crm1.sql

7. Create `server/src/services/contactService.ts`:
   - getContactsByCustomerId(customerId: string): Promise<Contact[]>
   - getContactById(id: string): Promise<Contact>
   - createContact(data: CreateContactData): Promise<Contact>
   - updateContact(id: string, data: UpdateContactData): Promise<Contact>
   - deleteContact(id: string): Promise<void>
   - setPrimaryContact(customerId: string, contactId: string): Promise<void>

8. Create `server/src/controllers/customerController.ts`:
    - GET /api/customers - Get all customers (with filters)
    - GET /api/customers/search - Search customers
    - GET /api/customers/:id - Get customer by ID
    - GET /api/customers/number/:number - Get customer by number
    - POST /api/customers - Create customer
    - PUT /api/customers/:id - Update customer
    - DELETE /api/customers/:id - Soft delete customer

9. Create `server/src/controllers/contactController.ts`:
    - GET /api/customers/:customerId/contacts - Get customer contacts
    - GET /api/contacts/:id - Get contact by ID
    - POST /api/customers/:customerId/contacts - Create contact
    - PUT /api/contacts/:id - Update contact
    - DELETE /api/contacts/:id - Soft delete contact
    - PUT /api/contacts/:id/primary - Set as primary contact

10. Create routes and register in app.ts

IMPORTANT: Follow client.customer_groups, client.customers, client.contacts tables from crm1.sql exactly. Use generate_customer_number function for auto-generation.
```

---

### Prompt 3.2: Customer Management - Frontend

```
Create customer management UI:

1. Create `frontend/src/types/customers.ts`:
   - CustomerGroup, Customer, Contact interfaces (matching backend)

2. Create `frontend/src/services/customerService.ts`:
   - getAllCustomers(filters?: CustomerFilters): Promise<ApiResponse<Customer[]>>
   - searchCustomers(query: string): Promise<ApiResponse<Customer[]>>
   - getCustomerById(id: string): Promise<ApiResponse<Customer>>
   - createCustomer(data: CreateCustomerData): Promise<ApiResponse<Customer>>
   - updateCustomer(id: string, data: UpdateCustomerData): Promise<ApiResponse<Customer>>
   - deleteCustomer(id: string): Promise<ApiResponse<void>>

3. Create `frontend/src/services/contactService.ts`:
   - getContactsByCustomerId(customerId: string): Promise<ApiResponse<Contact[]>>
   - createContact(customerId: string, data: CreateContactData): Promise<ApiResponse<Contact>>
   - updateContact(id: string, data: UpdateContactData): Promise<ApiResponse<Contact>>
   - deleteContact(id: string): Promise<ApiResponse<void>>

4. Create `frontend/src/pages/Customers/CustomerList.tsx`:
   - Customer list table with columns:
     * Customer Number
     * Company/Name
     * Email
     * Phone
     * Staff (assigned to)
     * Group
     * Status
   - Search functionality (name, company, email)
   - Filters (group, staff, status)
   - Add/Edit/Delete actions
   - Pagination

5. Create `frontend/src/pages/Customers/CustomerForm.tsx`:
   - Customer creation/editing form with tabs/sections:
     * Basic Info:
       - Customer Number (auto-generated, editable)
       - Type
       - Staff (dropdown)
       - Group (dropdown)
       - Company
       - Name Surname
     * Tax Information:
       - Tax Office
       - Tax Number
       - SSN
       - Executive
     * Billing Address:
       - Street, City, State, Zip, Country
     * Shipping Address:
       - Street, City, State, Zip, Country
       - Same as billing checkbox
     * Contact Information:
       - Phone, Fax, Email, Web
     * Location:
       - Latitude, Longitude (with map picker if possible)
     * Settings:
       - Risk Level
       - Customer Status
       - Default Payment Method
   - Form validation
   - Use React Hook Form

6. Create `frontend/src/pages/Customers/CustomerDetails.tsx`:
   - Customer details view
   - Tabs: Overview, Contacts, Invoices, Projects, etc.
   - Contact management section:
     * List contacts
     * Add/Edit/Delete contacts
     * Mark primary contact
   - Contact form fields:
     * Name, Surname
     * Phone, Extension, Mobile
     * Email, Username, Password
     * Language
     * Address
     * Skype, LinkedIn
     * Position
     * Primary checkbox
     * Admin checkbox
     * Inactive checkbox

7. Create `frontend/src/pages/CustomerGroups/CustomerGroupList.tsx`:
   - Customer group list
   - Add/Edit/Delete groups

8. Add routes in App.tsx:
   - /customers, /customers/new, /customers/:id, /customers/:id/edit
   - /customer-groups
```

---

## 📋 PHASE 4: FINANCIAL MANAGEMENT (INVOICES & PAYMENTS)

### Prompt 4.1: Invoice Management - Backend

```
Create invoice management system following crm1.sql schema:

1. Create `server/src/types/invoices.ts`:
   - InvoiceStatus interface (from admin.invoice_status table)
   - Invoice interface (from admin.invoices table)
   - Item interface (from admin.items table - generic items table for invoices, expenses, etc.)
   - Payment interface (from admin.payments table)
   - Account interface (from admin.accounts table)
   - Transform snake_case to camelCase
   - Follow crm1.sql column names exactly

2. Create `server/src/models/Invoice.ts`:
   - Transform database rows to application objects
   - Transform application objects to database format
   - Handle calculations (sub_total, total_tax, total_discount, total)

3. Create `server/src/repositories/accountRepository.ts`:
   - getAll(): Promise<Account[]>
   - getById(id: string): Promise<Account | null>
   - create(data: CreateAccountData): Promise<Account>
   - update(id: string, data: UpdateAccountData): Promise<Account>
   - softDelete(id: string): Promise<void>

4. Create `server/src/repositories/invoiceRepository.ts`:
   - getAll(filters?: InvoiceFilters): Promise<Invoice[]>
   - getById(id: string): Promise<Invoice | null>
   - getByInvoiceNumber(invoiceNumber: string): Promise<Invoice | null>
   - getByCustomerId(customerId: string): Promise<Invoice[]>
   - create(data: CreateInvoiceData): Promise<Invoice>
   - update(id: string, data: UpdateInvoiceData): Promise<Invoice>
   - softDelete(id: string): Promise<void>
   - Auto-generate invoice_number using function from crm1.sql
   - Follow admin.invoices table structure exactly:
     * invoice_number (unique, auto-generated)
     * invoiceId, token, no, serie
     * created, duedate
     * customer_id, expense_id, proposal_id, project_id, staff_id
     * datesend, datepayment
     * status_id
     * sub_total, total_discount, total_tax, total
     * billing_address, shipping_address (JSONB)
     * recurring_invoice_id
     * pdf_generated
     * custom_fields (JSONB)

5. Create `server/src/repositories/itemRepository.ts`:
   - getByRelation(relationType: string, relationId: string): Promise<Item[]>
   - getById(id: string): Promise<Item | null>
   - create(data: CreateItemData): Promise<Item>
   - update(id: string, data: UpdateItemData): Promise<Item>
   - delete(id: string): Promise<void>
   - Follow admin.items table structure exactly (generic items table for invoices, expenses, etc.):
     * relation_type, relation (UUID)
     * product_id (optional)
     * code, name, description
     * quantity, unit, price, tax, discount, total

6. Create `server/src/repositories/paymentRepository.ts`:
   - getAll(filters?: PaymentFilters): Promise<Payment[]>
   - getById(id: string): Promise<Payment | null>
   - getByInvoiceId(invoiceId: string): Promise<Payment[]>
   - getByCustomerId(customerId: string): Promise<Payment[]>
   - create(data: CreatePaymentData): Promise<Payment>
   - update(id: string, data: UpdatePaymentData): Promise<Payment>
   - softDelete(id: string): Promise<void>
   - Follow admin.payments table structure exactly

7. Create `server/src/services/invoiceService.ts`:
   - getAllInvoices(filters?: InvoiceFilters): Promise<Invoice[]>
   - getInvoiceById(id: string): Promise<Invoice>
   - getInvoiceByNumber(invoiceNumber: string): Promise<Invoice>
   - getInvoicesByCustomerId(customerId: string): Promise<Invoice[]>
   - createInvoice(data: CreateInvoiceData): Promise<Invoice>
   - updateInvoice(id: string, data: UpdateInvoiceData): Promise<Invoice>
   - deleteInvoice(id: string): Promise<void>
   - Calculate invoice totals (use calculate_invoice_total function from crm1.sql)
   - Use generate_invoice_number function from crm1.sql
   - Validate customer_id exists
   - Handle invoice items and calculate totals

8. Create `server/src/services/paymentService.ts`:
   - getAllPayments(filters?: PaymentFilters): Promise<Payment[]>
   - getPaymentById(id: string): Promise<Payment>
   - getPaymentsByInvoiceId(invoiceId: string): Promise<Payment[]>
   - createPayment(data: CreatePaymentData): Promise<Payment>
   - updatePayment(id: string, data: UpdatePaymentData): Promise<Payment>
   - deletePayment(id: string): Promise<void>
   - Link payment to invoice
   - Update invoice payment status

9. Create `server/src/controllers/invoiceController.ts`:
    - GET /api/invoices - Get all invoices (with filters)
    - GET /api/invoices/:id - Get invoice by ID
    - GET /api/invoices/customer/:customerId - Get customer invoices
    - POST /api/invoices - Create invoice
    - PUT /api/invoices/:id - Update invoice
    - DELETE /api/invoices/:id - Soft delete invoice
    - POST /api/invoices/:id/send - Send invoice
    - POST /api/invoices/:id/mark-paid - Mark invoice as paid

10. Create `server/src/controllers/paymentController.ts`:
    - GET /api/payments - Get all payments (with filters)
    - GET /api/payments/:id - Get payment by ID
    - GET /api/payments/invoice/:invoiceId - Get invoice payments
    - POST /api/payments - Create payment
    - PUT /api/payments/:id - Update payment
    - DELETE /api/payments/:id - Soft delete payment

11. Create routes and register in app.ts

IMPORTANT: Follow admin.accounts, admin.invoice_status, admin.invoices, admin.items (generic items table), admin.payments tables from crm1.sql exactly. Use generate_invoice_number and calculate_invoice_total functions.
```

---

### Prompt 4.2: Invoice Management - Frontend

```
Create invoice management UI:

1. Create `frontend/src/types/invoices.ts`:
   - Invoice, InvoiceItem, Payment, Account interfaces (matching backend)

2. Create `frontend/src/services/invoiceService.ts`:
   - getAllInvoices(filters?: InvoiceFilters): Promise<ApiResponse<Invoice[]>>
   - getInvoiceById(id: string): Promise<ApiResponse<Invoice>>
   - createInvoice(data: CreateInvoiceData): Promise<ApiResponse<Invoice>>
   - updateInvoice(id: string, data: UpdateInvoiceData): Promise<ApiResponse<Invoice>>
   - deleteInvoice(id: string): Promise<ApiResponse<void>>

3. Create `frontend/src/services/paymentService.ts`:
   - getAllPayments(filters?: PaymentFilters): Promise<ApiResponse<Payment[]>>
   - createPayment(data: CreatePaymentData): Promise<ApiResponse<Payment>>

4. Create `frontend/src/pages/Invoices/InvoiceList.tsx`:
   - Invoice list table with columns:
     * Invoice Number
     * Customer
     * Date
     * Due Date
     * Amount
     * Status
     * Payment Status
   - Filters (status, customer, date range)
   - Search
   - Add/Edit/Delete actions
   - Pagination

5. Create `frontend/src/pages/Invoices/InvoiceForm.tsx`:
   - Invoice creation/editing form:
     * Basic Info:
       - Invoice Number (auto-generated)
       - Customer (dropdown)
       - Staff (dropdown)
       - Date, Due Date
       - Status
     * Billing Address (from customer or custom)
     * Shipping Address (from customer or custom)
     * Invoice Items:
       - Product/Service (dropdown)
       - Description
       - Quantity
       - Unit Price
       - Tax Rate
       - Discount
       - Total (calculated)
       - Add/Remove items
     * Totals:
       - Sub Total (auto-calculated)
       - Total Discount
       - Total Tax
       - Grand Total
     * Notes
   - Real-time calculations
   - Form validation
   - Use React Hook Form

6. Create `frontend/src/pages/Invoices/InvoiceDetails.tsx`:
   - Invoice details view
   - Print/PDF button
   - Payment section:
     * List payments
     * Add payment
     * Payment form:
       - Amount
       - Payment Method
       - Account
       - Date
       - Reference Number
       - Notes
   - Payment history

7. Add routes in App.tsx:
   - /invoices, /invoices/new, /invoices/:id, /invoices/:id/edit
```

---

## 📋 PHASE 5: PROJECT & TASK MANAGEMENT

### Prompt 5.1: Project Management - Backend

```
Create project management system following crm1.sql schema:

1. Create `server/src/types/projects.ts`:
   - ProjectStatus interface (from staff.project_status table)
   - Project interface (from staff.projects table)
   - TaskStatus interface (from staff.task_status table)
   - Task interface (from staff.tasks table)
   - Transform snake_case to camelCase
   - Follow crm1.sql column names exactly

2. Create `server/src/models/Project.ts`:
   - Transform database rows to application objects
   - Transform application objects to database format
   - Handle progress calculation

3. Create `server/src/repositories/projectStatusRepository.ts`:
   - getAll(): Promise<ProjectStatus[]>
   - getById(id: number): Promise<ProjectStatus | null>

4. Create `server/src/repositories/projectRepository.ts`:
   - getAll(filters?: ProjectFilters): Promise<Project[]>
   - getById(id: string): Promise<Project | null>
   - getByProjectNumber(projectNumber: string): Promise<Project | null>
   - getByCustomerId(customerId: string): Promise<Project[]>
   - getByStaffId(staffId: string): Promise<Project[]>
   - create(data: CreateProjectData): Promise<Project>
   - update(id: string, data: UpdateProjectData): Promise<Project>
   - softDelete(id: string): Promise<void>
   - Auto-generate project_number using function from crm1.sql
   - Follow staff.projects table structure exactly:
     * project_number (unique, auto-generated)
     * customer_id, staff_id
     * status_id
     * progress (0-100)
     * start_date, deadline
     * budget, hourly_rate
     * name, description

5. Create `server/src/repositories/taskStatusRepository.ts`:
   - getAll(): Promise<TaskStatus[]>
   - getById(id: number): Promise<TaskStatus | null>

6. Create `server/src/repositories/taskRepository.ts`:
   - getByProjectId(projectId: string): Promise<Task[]>
   - getById(id: string): Promise<Task | null>
   - getByStaffId(staffId: string): Promise<Task[]>
   - create(data: CreateTaskData): Promise<Task>
   - update(id: string, data: UpdateTaskData): Promise<Task>
   - softDelete(id: string): Promise<void>
   - Follow staff.tasks table structure exactly:
     * project_id, staff_id
     * status_id
     * priority
     * name, description
     * start_date, due_date
     * hourly_rate
     * is_milestone
     * visible_to_customer
     * timer_started_at

7. Create `server/src/services/projectService.ts`:
   - getAllProjects(filters?: ProjectFilters): Promise<Project[]>
   - getProjectById(id: string): Promise<Project>
   - getProjectsByCustomerId(customerId: string): Promise<Project[]>
   - getProjectsByStaffId(staffId: string): Promise<Project[]>
   - createProject(data: CreateProjectData): Promise<Project>
   - updateProject(id: string, data: UpdateProjectData): Promise<Project>
   - deleteProject(id: string): Promise<void>
   - Calculate project progress based on tasks
   - Use generate_project_number function from crm1.sql
   - Validate customer_id and staff_id exist

8. Create `server/src/services/taskService.ts`:
   - getTasksByProjectId(projectId: string): Promise<Task[]>
   - getTaskById(id: string): Promise<Task>
   - getTasksByStaffId(staffId: string): Promise<Task[]>
   - createTask(data: CreateTaskData): Promise<Task>
   - updateTask(id: string, data: UpdateTaskData): Promise<Task>
   - deleteTask(id: string): Promise<void>
   - Update project progress when task status changes

9. Create `server/src/controllers/projectController.ts`:
    - GET /api/projects - Get all projects (with filters)
    - GET /api/projects/:id - Get project by ID
    - GET /api/projects/customer/:customerId - Get customer projects
    - POST /api/projects - Create project
    - PUT /api/projects/:id - Update project
    - DELETE /api/projects/:id - Soft delete project

10. Create `server/src/controllers/taskController.ts`:
    - GET /api/projects/:projectId/tasks - Get project tasks
    - GET /api/tasks/:id - Get task by ID
    - POST /api/projects/:projectId/tasks - Create task
    - PUT /api/tasks/:id - Update task
    - DELETE /api/tasks/:id - Soft delete task

11. Create routes and register in app.ts

IMPORTANT: Follow staff.project_status, staff.projects, staff.task_status, staff.tasks tables from crm1.sql exactly.
```

---

### Prompt 5.2: Project Management - Frontend

```
Create project management UI:

1. Create `frontend/src/types/projects.ts`:
   - Project, Task, ProjectStatus, TaskStatus interfaces (matching backend)

2. Create `frontend/src/services/projectService.ts`:
   - getAllProjects(filters?: ProjectFilters): Promise<ApiResponse<Project[]>>
   - getProjectById(id: string): Promise<ApiResponse<Project>>
   - createProject(data: CreateProjectData): Promise<ApiResponse<Project>>
   - updateProject(id: string, data: UpdateProjectData): Promise<ApiResponse<Project>>

3. Create `frontend/src/services/taskService.ts`:
   - getTasksByProjectId(projectId: string): Promise<ApiResponse<Task[]>>
   - createTask(projectId: string, data: CreateTaskData): Promise<ApiResponse<Task>>
   - updateTask(id: string, data: UpdateTaskData): Promise<ApiResponse<Task>>

4. Create `frontend/src/pages/Projects/ProjectList.tsx`:
   - Project list with cards or table:
     * Project Number
     * Name
     * Customer
     * Staff
     * Status
     * Progress
     * Deadline
   - Filters (status, customer, staff)
   - Search
   - Add/Edit/Delete actions

5. Create `frontend/src/pages/Projects/ProjectForm.tsx`:
   - Project creation/editing form:
     * Project Number (auto-generated)
     * Customer (dropdown)
     * Staff (dropdown)
     * Status
     * Name
     * Description
     * Start Date
     * Deadline
     * Budget
     * Hourly Rate
   - Form validation

6. Create `frontend/src/pages/Projects/ProjectDetails.tsx`:
   - Project details view
   - Progress bar
   - Tasks section:
     * Task list (Kanban board or list)
     * Add/Edit/Delete tasks
     * Task form:
       - Name, Description
       - Staff (dropdown)
       - Status
       - Priority
       - Start Date, Due Date
       - Hourly Rate
       - Milestone checkbox
       - Visible to Customer checkbox
     * Drag and drop for status (if Kanban)
   - Timeline view
   - Gantt chart (optional)

7. Add routes in App.tsx:
   - /projects, /projects/new, /projects/:id, /projects/:id/edit
```

---

## 📋 PHASE 6: ADDITIONAL FEATURES

### Prompt 6.0: Expenses & Proposals - Backend

```
Create expenses and proposals management following crm1.sql schema:

1. Create `server/src/types/expenses.ts`:
   - ExpenseCategory interface (from admin.expense_categories table)
   - Expense interface (from admin.expenses table)
   - Transform snake_case to camelCase
   - Follow crm1.sql structure exactly

2. Create `server/src/repositories/expenseCategoryRepository.ts`:
   - getAll(): Promise<ExpenseCategory[]>
   - getById(id: string): Promise<ExpenseCategory | null>
   - create(data: CreateExpenseCategoryData): Promise<ExpenseCategory>
   - update(id: string, data: UpdateExpenseCategoryData): Promise<ExpenseCategory>
   - softDelete(id: string): Promise<void>

3. Create `server/src/repositories/expenseRepository.ts`:
   - getAll(filters?: ExpenseFilters): Promise<Expense[]>
   - getById(id: string): Promise<Expense | null>
   - getByExpenseNumber(expenseNumber: string): Promise<Expense | null>
   - create(data: CreateExpenseData): Promise<Expense>
   - update(id: string, data: UpdateExpenseData): Promise<Expense>
   - softDelete(id: string): Promise<void>
   - Auto-generate expense_number
   - Follow admin.expenses table structure exactly:
     * expense_number (unique, auto-generated)
     * category_id, account_id
     * staff_id, customer_id (optional)
     * invoice_id (optional)
     * amount, tax
     * date, reference_number
     * note, attachment

4. Create `server/src/services/expenseService.ts`:
   - getAllExpenses(filters?: ExpenseFilters): Promise<Expense[]>
   - getExpenseById(id: string): Promise<Expense>
   - createExpense(data: CreateExpenseData): Promise<Expense>
   - updateExpense(id: string, data: UpdateExpenseData): Promise<Expense>
   - deleteExpense(id: string): Promise<void>

5. Create `server/src/types/proposals.ts`:
   - Proposal interface (from client.proposals table)
   - Transform snake_case to camelCase

6. Create `server/src/repositories/proposalRepository.ts`:
   - getAll(filters?: ProposalFilters): Promise<Proposal[]>
   - getById(id: string): Promise<Proposal | null>
   - getByProposalNumber(proposalNumber: string): Promise<Proposal | null>
   - create(data: CreateProposalData): Promise<Proposal>
   - update(id: string, data: UpdateProposalData): Promise<Proposal>
   - softDelete(id: string): Promise<void>
   - Auto-generate proposal_number
   - Follow client.proposals table structure exactly:
     * proposal_number (unique, auto-generated)
     * customer_id, staff_id
     * subject, content
     * open_till
     * currency, status
     * sub_total, total_tax, total

7. Create `server/src/types/orders.ts`:
   - Order interface (from client.orders table)

8. Create `server/src/repositories/orderRepository.ts`:
   - getAll(filters?: OrderFilters): Promise<Order[]>
   - getById(id: string): Promise<Order | null>
   - getByOrderNumber(orderNumber: string): Promise<Order | null>
   - create(data: CreateOrderData): Promise<Order>
   - update(id: string, data: UpdateOrderData): Promise<Order>
   - softDelete(id: string): Promise<void>
   - Auto-generate order_number
   - Follow client.orders table structure exactly

9. Create controllers and routes for expenses, proposals, orders

IMPORTANT: Follow admin.expense_categories, admin.expenses, client.proposals, client.orders tables from crm1.sql exactly.
```

---

### Prompt 6.1: Products & Services - Backend

```
Create products and services management following crm1.sql schema:

1. Create `server/src/types/products.ts`:
   - ProductCategory interface (from admin.product_categories table)
   - Product interface (from admin.products table)
   - Transform snake_case to camelCase
   - Follow crm1.sql structure exactly

2. Create `server/src/repositories/productCategoryRepository.ts`:
   - getAll(): Promise<ProductCategory[]>
   - getById(id: string): Promise<ProductCategory | null>
   - create(data: CreateProductCategoryData): Promise<ProductCategory>
   - update(id: string, data: UpdateProductCategoryData): Promise<ProductCategory>
   - softDelete(id: string): Promise<void>

3. Create `server/src/repositories/productRepository.ts`:
   - getAll(filters?: ProductFilters): Promise<Product[]>
   - getById(id: string): Promise<Product | null>
   - getByProductNumber(productNumber: string): Promise<Product | null>
   - getByCategoryId(categoryId: string): Promise<Product[]>
   - create(data: CreateProductData): Promise<Product>
   - update(id: string, data: UpdateProductData): Promise<Product>
   - softDelete(id: string): Promise<void>
   - Auto-generate product_number
   - Follow admin.products table structure exactly:
     * product_number (unique, auto-generated)
     * category_id
     * name, description
     * price, cost, tax
     * unit
     * stock
     * status (active/inactive)

4. Create `server/src/services/productService.ts`:
   - getAllProducts(filters?: ProductFilters): Promise<Product[]>
   - getProductById(id: string): Promise<Product>
   - getProductsByCategoryId(categoryId: string): Promise<Product[]>
   - createProduct(data: CreateProductData): Promise<Product>
   - updateProduct(id: string, data: UpdateProductData): Promise<Product>
   - deleteProduct(id: string): Promise<void>
   - Search products by name

5. Create `server/src/controllers/productController.ts`:
    - GET /api/products - Get all products (with filters)
    - GET /api/products/:id - Get product by ID
    - GET /api/products/category/:categoryId - Get products by category
    - POST /api/products - Create product
    - PUT /api/products/:id - Update product
    - DELETE /api/products/:id - Soft delete product

6. Create routes and register in app.ts

IMPORTANT: Follow admin.product_categories and admin.products tables from crm1.sql exactly.
```

---

### Prompt 6.2: Leads Management - Backend

```
Create leads management system following crm1.sql schema:

1. Create `server/src/types/leads.ts`:
   - LeadSource interface (from client.lead_sources table)
   - LeadStatus interface (from client.lead_status table)
   - Lead interface (from client.leads table)
   - Transform snake_case to camelCase
   - Follow crm1.sql structure exactly

2. Create `server/src/repositories/leadSourceRepository.ts`:
   - getAll(): Promise<LeadSource[]>
   - getById(id: string): Promise<LeadSource | null>
   - create(data: CreateLeadSourceData): Promise<LeadSource>
   - update(id: string, data: UpdateLeadSourceData): Promise<LeadSource>
   - softDelete(id: string): Promise<void>

3. Create `server/src/repositories/leadStatusRepository.ts`:
   - getAll(): Promise<LeadStatus[]>
   - getById(id: string): Promise<LeadStatus | null>

4. Create `server/src/repositories/leadRepository.ts`:
   - getAll(filters?: LeadFilters): Promise<Lead[]>
   - getById(id: string): Promise<Lead | null>
   - getByLeadNumber(leadNumber: string): Promise<Lead | null>
   - getByStaffId(staffId: string): Promise<Lead[]>
   - create(data: CreateLeadData): Promise<Lead>
   - update(id: string, data: UpdateLeadData): Promise<Lead>
   - softDelete(id: string): Promise<void>
   - Auto-generate lead_number
   - Follow client.leads table structure exactly:
     * lead_number (unique, auto-generated)
     * source_id, status_id
     * staff_id
     * name, company, email, phone
     * address, city, state, zipcode, country
     * value (estimated value)
     * description

5. Create `server/src/services/leadService.ts`:
   - getAllLeads(filters?: LeadFilters): Promise<Lead[]>
   - getLeadById(id: string): Promise<Lead>
   - getLeadsByStaffId(staffId: string): Promise<Lead[]>
   - createLead(data: CreateLeadData): Promise<Lead>
   - updateLead(id: string, data: UpdateLeadData): Promise<Lead>
   - deleteLead(id: string): Promise<void>
   - Convert lead to customer
   - Search leads

6. Create `server/src/controllers/leadController.ts`:
    - GET /api/leads - Get all leads (with filters)
    - GET /api/leads/:id - Get lead by ID
    - GET /api/leads/staff/:staffId - Get staff leads
    - POST /api/leads - Create lead
    - PUT /api/leads/:id - Update lead
    - DELETE /api/leads/:id - Soft delete lead
    - POST /api/leads/:id/convert - Convert lead to customer

7. Create routes and register in app.ts

IMPORTANT: Follow client.lead_sources, client.lead_status, client.leads tables from crm1.sql exactly. Note: Leads are in client schema, not staff schema.
```

---

### Prompt 6.3: Support Tickets - Backend

```
Create support ticket system following crm1.sql schema:

1. Create `server/src/types/tickets.ts`:
   - TicketStatus interface (from client.ticket_status table)
   - Ticket interface (from client.tickets table)
   - TicketReply interface (from client.ticket_replies table)
   - Transform snake_case to camelCase
   - Follow crm1.sql structure exactly

2. Create `server/src/repositories/ticketStatusRepository.ts`:
   - getAll(): Promise<TicketStatus[]>
   - getById(id: string): Promise<TicketStatus | null>

3. Create `server/src/repositories/ticketRepository.ts`:
   - getAll(filters?: TicketFilters): Promise<Ticket[]>
   - getById(id: string): Promise<Ticket | null>
   - getByTicketNumber(ticketNumber: string): Promise<Ticket | null>
   - getByCustomerId(customerId: string): Promise<Ticket[]>
   - getByStaffId(staffId: string): Promise<Ticket[]>
   - create(data: CreateTicketData): Promise<Ticket>
   - update(id: string, data: UpdateTicketData): Promise<Ticket>
   - softDelete(id: string): Promise<void>
   - Auto-generate ticket_number
   - Follow client.tickets table structure exactly:
     * ticket_number (unique, auto-generated)
     * customer_id, staff_id, department_id
     * subject, message
     * status_id, priority
     * date, lastreply
     * attachment

4. Create `server/src/repositories/ticketReplyRepository.ts`:
   - getByTicketId(ticketId: string): Promise<TicketReply[]>
   - getById(id: string): Promise<TicketReply | null>
   - create(data: CreateTicketReplyData): Promise<TicketReply>
   - update(id: string, data: UpdateTicketReplyData): Promise<TicketReply>
   - softDelete(id: string): Promise<void>
   - Follow client.ticket_replies table structure exactly

5. Create `server/src/services/ticketService.ts`:
   - getAllTickets(filters?: TicketFilters): Promise<Ticket[]>
   - getTicketById(id: string): Promise<Ticket>
   - getTicketsByCustomerId(customerId: string): Promise<Ticket[]>
   - createTicket(data: CreateTicketData): Promise<Ticket>
   - updateTicket(id: string, data: UpdateTicketData): Promise<Ticket>
   - deleteTicket(id: string): Promise<void>
   - AddReply(ticketId: string, data: CreateTicketReplyData): Promise<TicketReply>
   - Update lastreply timestamp when reply added

6. Create `server/src/controllers/ticketController.ts`:
    - GET /api/tickets - Get all tickets (with filters)
    - GET /api/tickets/:id - Get ticket by ID
    - GET /api/tickets/customer/:customerId - Get customer tickets
    - POST /api/tickets - Create ticket
    - PUT /api/tickets/:id - Update ticket
    - DELETE /api/tickets/:id - Soft delete ticket
    - GET /api/tickets/:id/replies - Get ticket replies
    - POST /api/tickets/:id/replies - Add reply to ticket

7. Create routes and register in app.ts

IMPORTANT: Follow client.ticket_status, client.tickets, client.ticket_replies tables from crm1.sql exactly. Note: Tickets are in client schema, not staff schema.
```

---

## 📋 PHASE 7: PROJECT COLLABORATION & ADVANCED FEATURES

### Prompt 7.0: Project Collaboration Features - Backend

```
Create project collaboration features following crm1.sql schema:

1. Create `server/src/types/collaboration.ts`:
   - ProjectMember interface (from staff.project_members table)
   - Milestone interface (from staff.milestones table)
   - Subtask interface (from staff.subtasks table)
   - TaskTimer interface (from staff.task_timer table)
   - Discussion interface (from staff.discussions table)
   - DiscussionComment interface (from staff.discussion_comments table)
   - Comment interface (from admin.comments table)
   - Note interface (from admin.notes table)
   - Transform snake_case to camelCase
   - Follow crm1.sql structure exactly

2. Create `server/src/repositories/projectMemberRepository.ts`:
   - getByProjectId(projectId: string): Promise<ProjectMember[]>
   - getByStaffId(staffId: string): Promise<ProjectMember[]>
   - create(data: CreateProjectMemberData): Promise<ProjectMember>
   - update(id: string, data: UpdateProjectMemberData): Promise<ProjectMember>
   - delete(id: string): Promise<void>
   - Follow staff.project_members table structure exactly:
     * project_id, staff_id (unique together)
     * role ('lead', 'member', 'viewer')

3. Create `server/src/repositories/milestoneRepository.ts`:
   - getByProjectId(projectId: string): Promise<Milestone[]>
   - getById(id: string): Promise<Milestone | null>
   - create(data: CreateMilestoneData): Promise<Milestone>
   - update(id: string, data: UpdateMilestoneData): Promise<Milestone>
   - delete(id: string): Promise<void>
   - markComplete(id: string): Promise<Milestone>
   - Follow staff.milestones table structure exactly:
     * project_id, name, description
     * due_date, order, color
     * completed, completed_at

4. Create `server/src/repositories/subtaskRepository.ts`:
   - getByTaskId(taskId: string): Promise<Subtask[]>
   - getById(id: string): Promise<Subtask | null>
   - create(data: CreateSubtaskData): Promise<Subtask>
   - update(id: string, data: UpdateSubtaskData): Promise<Subtask>
   - delete(id: string): Promise<void>
   - markComplete(id: string): Promise<Subtask>
   - Follow staff.subtasks table structure exactly:
     * task_id, staff_id
     * description, completed, completed_at
     * order

5. Create `server/src/repositories/taskTimerRepository.ts`:
   - getByTaskId(taskId: string): Promise<TaskTimer[]>
   - getByStaffId(staffId: string): Promise<TaskTimer[]>
   - getActiveTimer(staffId: string): Promise<TaskTimer | null>
   - create(data: CreateTaskTimerData): Promise<TaskTimer>
   - stopTimer(id: string): Promise<TaskTimer>
   - calculateDuration(startTime: Date, endTime: Date): number
   - Follow staff.task_timer table structure exactly:
     * task_id, staff_id, project_id
     * start_time, end_time
     * duration_minutes
     * is_billable, hourly_rate
     * note

6. Create `server/src/repositories/discussionRepository.ts`:
   - getByRelation(relationType: string, relationId: string): Promise<Discussion[]>
   - getById(id: string): Promise<Discussion | null>
   - create(data: CreateDiscussionData): Promise<Discussion>
   - update(id: string, data: UpdateDiscussionData): Promise<Discussion>
   - softDelete(id: string): Promise<void>
   - Follow staff.discussions table structure exactly:
     * relation_type, relation_id
     * subject, description
     * show_to_customer
     * staff_id

7. Create `server/src/repositories/discussionCommentRepository.ts`:
   - getByDiscussionId(discussionId: string): Promise<DiscussionComment[]>
   - getById(id: string): Promise<DiscussionComment | null>
   - create(data: CreateDiscussionCommentData): Promise<DiscussionComment>
   - update(id: string, data: UpdateDiscussionCommentData): Promise<DiscussionComment>
   - softDelete(id: string): Promise<void>
   - Follow staff.discussion_comments table structure exactly:
     * discussion_id
     * staff_id, contact_id
     * content

8. Create `server/src/repositories/commentRepository.ts`:
   - getByRelation(relationType: string, relationId: string): Promise<Comment[]>
   - getById(id: string): Promise<Comment | null>
   - create(data: CreateCommentData): Promise<Comment>
   - update(id: string, data: UpdateCommentData): Promise<Comment>
   - softDelete(id: string): Promise<void>
   - Follow admin.comments table structure exactly (generic comments)

9. Create `server/src/repositories/noteRepository.ts`:
   - getByRelation(relationType: string, relationId: string): Promise<Note[]>
   - getById(id: string): Promise<Note | null>
   - create(data: CreateNoteData): Promise<Note>
   - update(id: string, data: UpdateNoteData): Promise<Note>
   - softDelete(id: string): Promise<void>
   - Follow admin.notes table structure exactly:
     * relation_type, relation_id
     * description, added_by
     * customer_id, show_to_customer

10. Create services for all collaboration features
11. Create controllers and routes

IMPORTANT: Follow staff.project_members, staff.milestones, staff.subtasks, staff.task_timer, staff.discussions, staff.discussion_comments, admin.comments, admin.notes tables from crm1.sql exactly.
```

---

## 📋 PHASE 7: ADVANCED FEATURES

### Prompt 7.1: Custom Fields System - Backend

```
Create custom fields system following crm1.sql schema:

1. Create `server/src/types/customFields.ts`:
   - CustomFieldType interface (from admin.custom_field_types table)
   - CustomFieldGroup interface (from admin.custom_field_groups table)
   - CustomField interface (from admin.custom_fields table)
   - CustomFieldData interface (from admin.custom_fields_data table)
   - FieldTemplate interface (from admin.field_templates table)
   - Tag interface (from admin.tags table)
   - Transform snake_case to camelCase
   - Follow crm1.sql structure exactly

2. Create `server/src/repositories/customFieldTypeRepository.ts`:
   - getAll(): Promise<CustomFieldType[]>
   - getById(id: string): Promise<CustomFieldType | null>

3. Create `server/src/repositories/customFieldGroupRepository.ts`:
   - getAll(): Promise<CustomFieldGroup[]>
   - getById(id: string): Promise<CustomFieldGroup | null>
   - create(data: CreateCustomFieldGroupData): Promise<CustomFieldGroup>
   - update(id: string, data: UpdateCustomFieldGroupData): Promise<CustomFieldGroup>
   - softDelete(id: string): Promise<void>

4. Create `server/src/repositories/customFieldRepository.ts`:
   - getByRelation(relation: string): Promise<CustomField[]>
   - getById(id: string): Promise<CustomField | null>
   - create(data: CreateCustomFieldData): Promise<CustomField>
   - update(id: string, data: UpdateCustomFieldData): Promise<CustomField>
   - softDelete(id: string): Promise<void>
   - Follow admin.custom_fields table structure exactly:
     * group_id, field_type_id
     * name, field_key (unique per relation)
     * relation (customers, invoices, projects, etc.)
     * description, placeholder, default_value
     * is_required, is_unique, is_searchable, is_filterable
     * validation_rules (JSONB)
     * options (JSONB) - for select fields
     * conditional_logic (JSONB)
     * display_settings (JSONB)

5. Create `server/src/repositories/customFieldDataRepository.ts`:
   - getByRelation(relationType: string, relationId: string): Promise<CustomFieldData[]>
   - getByFieldId(fieldId: string, relationType: string, relationId: string): Promise<CustomFieldData | null>
   - createOrUpdate(data: CreateCustomFieldDataData): Promise<CustomFieldData>
   - delete(id: string): Promise<void>
   - Follow admin.custom_fields_data table structure exactly:
     * field_id, relation_type, relation_id
     * value_text, value_number, value_date, value_datetime, value_boolean, value_json
     * At least one value field must be set

6. Create `server/src/repositories/fieldTemplateRepository.ts`:
   - getAll(): Promise<FieldTemplate[]>
   - getByIndustry(industry: string): Promise<FieldTemplate[]>
   - getById(id: string): Promise<FieldTemplate | null>
   - create(data: CreateFieldTemplateData): Promise<FieldTemplate>
   - Apply template to relation (create fields from template)

7. Create `server/src/repositories/tagRepository.ts`:
   - getByRelation(relationType: string, relationId: string): Promise<Tag[]>
   - create(data: CreateTagData): Promise<Tag>
   - delete(id: string): Promise<void>
   - Follow admin.tags table structure exactly

8. Create `server/src/services/customFieldService.ts`:
   - getFieldsByRelation(relation: string): Promise<CustomField[]>
   - createField(data: CreateCustomFieldData): Promise<CustomField>
   - updateField(id: string, data: UpdateCustomFieldData): Promise<CustomField>
   - deleteField(id: string): Promise<void>
   - getFieldData(relationType: string, relationId: string): Promise<CustomFieldData[]>
   - saveFieldData(relationType: string, relationId: string, data: CustomFieldDataInput[]): Promise<void>
   - Validate field data based on field definition
   - Apply field template to relation

9. Create `server/src/services/tagService.ts`:
   - getTagsByRelation(relationType: string, relationId: string): Promise<Tag[]>
   - addTag(data: CreateTagData): Promise<Tag>
   - removeTag(id: string): Promise<void>

10. Create `server/src/controllers/customFieldController.ts`:
    - GET /api/custom-fields/:relation - Get fields for relation
    - GET /api/custom-fields/:id - Get field by ID
    - POST /api/custom-fields - Create field
    - PUT /api/custom-fields/:id - Update field
    - DELETE /api/custom-fields/:id - Delete field
    - GET /api/custom-fields/data/:relation/:relationId - Get field data
    - POST /api/custom-fields/data/:relation/:relationId - Save field data
    - POST /api/custom-fields/templates/:templateId/apply - Apply template

11. Create `server/src/controllers/tagController.ts`:
    - GET /api/tags/:relation/:relationId - Get tags
    - POST /api/tags - Add tag
    - DELETE /api/tags/:id - Remove tag

12. Create routes and register in app.ts

IMPORTANT: Follow admin.custom_field_types, admin.custom_field_groups, admin.custom_fields, admin.custom_fields_data, admin.field_templates, admin.tags tables from crm1.sql exactly. Note: Table is admin.custom_fields (not custom_fields_definition).
```

---

### Prompt 7.2: Email System - Backend

```
Create email system following crm1.sql schema:

1. Create `server/src/types/emails.ts`:
   - EmailQueue interface (from admin.email_queue table)
   - EmailTemplate interface (from admin.email_templates table)
   - Follow crm1.sql structure exactly

2. Create email service with SMTP configuration
3. Create email queue processor
4. Follow admin.email_queue and admin.email_templates tables from crm1.sql
```

---

### Prompt 7.3: Reports & Analytics - Backend

```
Create reporting system using views from crm1.sql:

1. Use existing views from crm1.sql:
   - v_active_customers
   - v_active_invoices
   - v_active_projects
   - v_customer_summary
   - v_staff_performance
   - v_active_custom_fields
   - v_custom_fields_data_detailed
   - v_customers_with_custom_fields
   - v_monthly_revenue
   - v_top_customers
   - v_pending_payments
   - v_projects_by_status
   - v_staff_workload

2. Create `server/src/types/reports.ts`:
   - MonthlyRevenue interface
   - TopCustomer interface
   - PendingPayment interface
   - ProjectStatusSummary interface
   - StaffWorkload interface
   - CustomerSummary interface
   - StaffPerformance interface

3. Create `server/src/services/reportService.ts`:
   - getActiveCustomers(): Promise<Customer[]>
   - getActiveInvoices(): Promise<Invoice[]>
   - getActiveProjects(): Promise<Project[]>
   - getCustomerSummary(customerId: string): Promise<CustomerSummary>
   - getStaffPerformance(staffId?: string): Promise<StaffPerformance[]>
   - getMonthlyRevenue(): Promise<MonthlyRevenue[]>
   - getTopCustomers(limit?: number): Promise<TopCustomer[]>
   - getPendingPayments(): Promise<PendingPayment[]>
   - getProjectsByStatus(): Promise<ProjectStatusSummary[]>
   - getStaffWorkload(): Promise<StaffWorkload[]>
   - getActiveCustomFields(relation?: string): Promise<CustomField[]>
   - getCustomFieldsDataDetailed(relationType: string, relationId: string): Promise<CustomFieldData[]>

4. Create `server/src/controllers/reportController.ts`:
   - GET /api/reports/customers/active
   - GET /api/reports/invoices/active
   - GET /api/reports/projects/active
   - GET /api/reports/customers/:id/summary
   - GET /api/reports/staff/performance
   - GET /api/reports/revenue/monthly
   - GET /api/reports/customers/top
   - GET /api/reports/payments/pending
   - GET /api/reports/projects/status
   - GET /api/reports/staff/workload
   - GET /api/reports/custom-fields/active
   - GET /api/reports/custom-fields/data/:relation/:id

5. Create routes and register in app.ts

IMPORTANT: Use all views from crm1.sql for comprehensive reporting.
```

---

## 📋 PHASE 8: FRONTEND DASHBOARD & UI

### Prompt 8.1: Dashboard - Frontend

```
Create main dashboard:

1. Create `frontend/src/pages/Dashboard/Dashboard.tsx`:
   - Statistics cards:
     * Total Customers
     * Total Invoices
     * Pending Payments
     * Active Projects
     * Total Revenue (this month)
   - Charts:
     * Monthly Revenue Chart
     * Projects by Status
     * Top Customers
   - Recent Activity:
     * Recent Invoices
     * Recent Customers
     * Recent Projects
   - Quick Actions
   - Use recharts or chart.js

2. Create dashboard widgets/components
3. Fetch data from report endpoints
4. Real-time updates (optional)
```

---

### Prompt 8.2: Appointments & Meetings - Backend

```
Create appointments and meetings system following crm1.sql schema:

1. Create `server/src/types/appointments.ts`:
   - Appointment interface (from client.appointments table)
   - Meeting interface (from staff.meetings table)
   - Transform snake_case to camelCase
   - Follow crm1.sql structure exactly

2. Create `server/src/repositories/appointmentRepository.ts`:
   - getAll(filters?: AppointmentFilters): Promise<Appointment[]>
   - getById(id: string): Promise<Appointment | null>
   - getByCustomerId(customerId: string): Promise<Appointment[]>
   - getByStaffId(staffId: string): Promise<Appointment[]>
   - getByDate(date: Date, staffId?: string): Promise<Appointment[]>
   - create(data: CreateAppointmentData): Promise<Appointment>
   - update(id: string, data: UpdateAppointmentData): Promise<Appointment>
   - softDelete(id: string): Promise<void>
   - Follow client.appointments table structure exactly:
     * contact_id, staff_id, customer_id
     * booking_date, start_time, end_time
     * status (1=Pending, 2=Confirmed, 3=Completed, 4=Cancelled)
     * notes, reminder_sent

3. Create `server/src/repositories/meetingRepository.ts`:
   - getAll(filters?: MeetingFilters): Promise<Meeting[]>
   - getById(id: string): Promise<Meeting | null>
   - getByCustomerId(customerId: string): Promise<Meeting[]>
   - getByStaffId(staffId: string): Promise<Meeting[]>
   - create(data: CreateMeetingData): Promise<Meeting>
   - update(id: string, data: UpdateMeetingData): Promise<Meeting>
   - softDelete(id: string): Promise<void>
   - Follow staff.meetings table structure exactly:
     * title, description
     * customer_id, staff_id
     * date, start_time, end_time
     * location
     * status (1=Scheduled, 2=Completed, 3=Cancelled)

4. Create services and controllers
5. Create routes

IMPORTANT: Follow client.appointments and staff.meetings tables from crm1.sql exactly.
```

---

### Prompt 8.3: Calendar & Events - Backend

```
Create calendar and events system following crm1.sql schema:

1. Create `server/src/types/events.ts`:
   - EventType interface (from staff.event_types table)
   - Event interface (from staff.events table)
   - Transform snake_case to camelCase
   - Follow crm1.sql structure exactly

2. Create `server/src/repositories/eventTypeRepository.ts`:
   - getAll(): Promise<EventType[]>
   - getById(id: string): Promise<EventType | null>
   - create(data: CreateEventTypeData): Promise<EventType>
   - update(id: string, data: UpdateEventTypeData): Promise<EventType>
   - delete(id: string): Promise<void>
   - Follow staff.event_types table structure exactly:
     * name, color, public

3. Create `server/src/repositories/eventRepository.ts`:
   - getAll(filters?: EventFilters): Promise<Event[]>
   - getById(id: string): Promise<Event | null>
   - getByStaffId(staffId: string): Promise<Event[]>
   - getByDateRange(startDate: Date, endDate: Date, staffId?: string): Promise<Event[]>
   - create(data: CreateEventData): Promise<Event>
   - update(id: string, data: UpdateEventData): Promise<Event>
   - softDelete(id: string): Promise<void>
   - Follow staff.events table structure exactly:
     * title, detail
     * staff_id, event_type_id
     * start, end
     * color, public
     * reminder, is_all_day

4. Create services and controllers
5. Create routes

IMPORTANT: Follow staff.event_types and staff.events tables from crm1.sql exactly.
```

---

### Prompt 8.4: Automation & Utilities - Backend

```
Create automation and utility features following crm1.sql schema:

1. Create `server/src/types/automation.ts`:
   - RecurringTransaction interface (from admin.recurring table)
   - File interface (from admin.files table)
   - Reminder interface (from admin.reminders table)
   - Notification interface (from admin.notifications table)
   - Todo interface (from staff.todo table)
   - Transform snake_case to camelCase
   - Follow crm1.sql structure exactly

2. Create `server/src/repositories/recurringRepository.ts`:
   - getAll(filters?: RecurringFilters): Promise<RecurringTransaction[]>
   - getById(id: string): Promise<RecurringTransaction | null>
   - getActive(): Promise<RecurringTransaction[]>
   - create(data: CreateRecurringData): Promise<RecurringTransaction>
   - update(id: string, data: UpdateRecurringData): Promise<RecurringTransaction>
   - processRecurring(): Promise<void> (background job)
   - Follow admin.recurring table structure exactly:
     * relation_type ('invoice', 'expense', 'deposit')
     * relation_id
     * period, type (0=day, 1=week, 2=month, 3=year)
     * end_date, status
     * last_generated, next_generation_date

3. Create `server/src/repositories/fileRepository.ts`:
   - getByRelation(relationType: string, relationId: string): Promise<File[]>
   - getById(id: string): Promise<File | null>
   - create(data: CreateFileData): Promise<File>
   - delete(id: string): Promise<void>
   - Follow admin.files table structure exactly:
     * relation_type, relation_id
     * file_name, file_path
     * file_size, mime_type
     * uploaded_by, is_old

4. Create `server/src/repositories/reminderRepository.ts`:
   - getByRelation(relationType: string, relationId: string): Promise<Reminder[]>
   - getByStaffId(staffId: string): Promise<Reminder[]>
   - getUpcoming(days?: number): Promise<Reminder[]>
   - create(data: CreateReminderData): Promise<Reminder>
   - update(id: string, data: UpdateReminderData): Promise<Reminder>
   - markNotified(id: string): Promise<Reminder>
   - Follow admin.reminders table structure exactly:
     * relation_type, relation_id
     * staff_id, description
     * reminder_date
     * is_notified, notified_at
     * public

5. Create `server/src/repositories/notificationRepository.ts`:
   - getByTarget(target: string, targetId?: string): Promise<Notification[]>
   - getUnread(target: string, targetId?: string): Promise<Notification[]>
   - create(data: CreateNotificationData): Promise<Notification>
   - markAsRead(id: string): Promise<Notification>
   - markAllAsRead(target: string, targetId?: string): Promise<void>
   - Follow admin.notifications table structure exactly:
     * target ('staff', 'customer', 'all')
     * target_id, type
     * title, message, link
     * is_read, read_at

6. Create `server/src/repositories/todoRepository.ts`:
   - getByStaffId(staffId: string): Promise<Todo[]>
   - getById(id: string): Promise<Todo | null>
   - create(data: CreateTodoData): Promise<Todo>
   - update(id: string, data: UpdateTodoData): Promise<Todo>
   - delete(id: string): Promise<void>
   - markDone(id: string): Promise<Todo>
   - Follow staff.todo table structure exactly:
     * staff_id, description
     * done, due_date, priority

7. Create services for all automation features
8. Create background jobs for:
   - Recurring transaction processing
   - Reminder notifications
   - Email queue processing

9. Create controllers and routes

IMPORTANT: Follow admin.recurring, admin.files, admin.reminders, admin.notifications, staff.todo tables from crm1.sql exactly.
```

---

### Prompt 8.5: Settings & Configuration - Backend

```
Create settings management following crm1.sql schema:

1. Create `server/src/types/settings.ts`:
   - AppConfig interface (from admin.app_config table)
   - SystemSettings interface (from admin.settings table)
   - Transform snake_case to camelCase
   - Follow crm1.sql structure exactly

2. Create `server/src/repositories/appConfigRepository.ts`:
   - getAll(): Promise<AppConfig[]>
   - getByName(name: string): Promise<AppConfig | null>
   - createOrUpdate(name: string, value: string): Promise<AppConfig>
   - delete(name: string): Promise<void>
   - Follow admin.app_config table structure exactly:
     * name (unique), value

3. Create `server/src/repositories/settingsRepository.ts`:
   - get(): Promise<SystemSettings>
   - update(data: UpdateSystemSettingsData): Promise<SystemSettings>
   - Follow admin.settings table structure exactly (single row table):
     * settingname (primary key)
     * crm_name, company
     * email, phone, fax
     * address fields (country_id, state, city, etc.)
     * taxoffice, vatnumber
     * currency settings (currencyid, currencyposition, unitseparator)
     * dateformat, default_timezone, languageid
     * SMTP settings (smtphost, smtpport, smtpusername, smtppassoword, etc.)
     * logo, app_logo
     * accepted_files_formats (JSONB)
     * allowed_ip_adresses (JSONB)
     * two_factor_authentication
     * is_demo

4. Create `server/src/services/settingsService.ts`:
   - getSettings(): Promise<SystemSettings>
   - updateSettings(data: UpdateSystemSettingsData): Promise<SystemSettings>
   - getAppConfig(name: string): Promise<string | null>
   - setAppConfig(name: string, value: string): Promise<void>
   - Validate settings data
   - Handle file uploads for logos

5. Create `server/src/controllers/settingsController.ts`:
    - GET /api/settings - Get system settings
    - PUT /api/settings - Update system settings
    - GET /api/settings/config/:name - Get app config
    - POST /api/settings/config - Set app config

6. Create routes and register in app.ts

IMPORTANT: Follow admin.app_config and admin.settings tables from crm1.sql exactly. Note: admin.settings is a single-row table with settingname as primary key.
```

---

## 🎯 DEVELOPMENT WORKFLOW

### Step-by-Step Process:

1. **Read the Prompt Carefully**
   - Understand what needs to be built
   - Check dependencies from project.md
   - Review crm1.sql schema for that feature

2. **Check Existing Code**
   - Look at similar existing code patterns
   - Follow the same structure
   - Maintain consistency

3. **Implement Backend First**
   - Types → Models → Repositories → Services → Controllers → Routes
   - Test each layer before moving to next

4. **Implement Frontend**
   - Types → Services → Components → Pages → Routes
   - Test UI functionality

5. **Test Integration**
   - Test API endpoints
   - Test frontend-backend integration
   - Test error handling

6. **Verify Schema Compliance**
   - Double-check table names match crm1.sql
   - Verify column names match
   - Check foreign keys and constraints

---

## 🔑 KEY REMINDERS

1. **ALWAYS check crm1.sql before creating any database-related code**
2. **Follow project.md step order - don't skip dependencies**
3. **Use snake_case in database, camelCase in application code**
4. **Transform data between database and application layers**
5. **Use parameterized queries for security**
6. **Handle soft deletes (deleted_at IS NULL)**
7. **Follow existing code patterns in the project**
8. **Test after each implementation**

---

## 📝 NOTES

- Har prompt ko ek baar mein complete karo
- Test karo before next prompt
- Agar koi issue ho, pehle crm1.sql check karo
- Schema changes mat karo - exactly follow karo
- Error handling zaroori hai har level par

---

---

## 📊 COMPLETE TABLE COVERAGE CHECKLIST

### ✅ All Tables from crm1.sql Covered:

**Users Schema:**
- ✅ users.users_credentials
- ✅ users.users_account_info
- ✅ users.users_logging_details
- ✅ users.user_tokens
- ✅ users.refresh_tokens

**Staff Schema:**
- ✅ staff.departments
- ✅ staff.roles
- ✅ staff.staff
- ✅ staff.staff_work_plan
- ✅ staff.project_status
- ✅ staff.projects
- ✅ staff.task_status
- ✅ staff.tasks
- ✅ staff.project_members
- ✅ staff.milestones
- ✅ staff.subtasks
- ✅ staff.task_timer
- ✅ staff.discussions
- ✅ staff.discussion_comments
- ✅ staff.meetings
- ✅ staff.event_types
- ✅ staff.events
- ✅ staff.todo

**Client Schema:**
- ✅ client.customer_groups
- ✅ client.customers
- ✅ client.contacts
- ✅ client.lead_sources
- ✅ client.lead_status
- ✅ client.leads
- ✅ client.ticket_status
- ✅ client.tickets
- ✅ client.ticket_replies
- ✅ client.proposals
- ✅ client.orders
- ✅ client.appointments

**Admin Schema:**
- ✅ admin.accounts
- ✅ admin.invoice_status
- ✅ admin.invoices
- ✅ admin.items (generic items table)
- ✅ admin.payments
- ✅ admin.product_categories
- ✅ admin.products
- ✅ admin.expense_categories
- ✅ admin.expenses
- ✅ admin.custom_field_types
- ✅ admin.custom_field_groups
- ✅ admin.custom_fields
- ✅ admin.custom_fields_data
- ✅ admin.field_templates
- ✅ admin.tags
- ✅ admin.email_queue
- ✅ admin.email_templates
- ✅ admin.comments
- ✅ admin.notes
- ✅ admin.recurring
- ✅ admin.files
- ✅ admin.reminders
- ✅ admin.notifications
- ✅ admin.app_config
- ✅ admin.settings

### ✅ All Functions Covered:
- ✅ update_updated_at_column()
- ✅ calculate_session_duration()
- ✅ soft_delete_record()
- ✅ restore_deleted_record()
- ✅ generate_customer_number()
- ✅ generate_invoice_number()
- ✅ calculate_invoice_total()
- ✅ get_customer_lifetime_value()

### ✅ All Views Covered:
- ✅ v_active_customers
- ✅ v_active_invoices
- ✅ v_active_projects
- ✅ v_customer_summary
- ✅ v_staff_performance
- ✅ v_active_custom_fields
- ✅ v_custom_fields_data_detailed
- ✅ v_customers_with_custom_fields
- ✅ v_monthly_revenue
- ✅ v_top_customers
- ✅ v_pending_payments
- ✅ v_projects_by_status
- ✅ v_staff_workload

**Total: 60 Tables, 9 Functions, 13 Views - All Covered! ✅**

---

**Happy Coding! 🚀**

**Remember: Always follow crm1.sql schema exactly!**


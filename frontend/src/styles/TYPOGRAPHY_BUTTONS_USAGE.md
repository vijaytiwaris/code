# Typography & Buttons Usage Guide

## 📝 Typography Classes

### Headings

```html
<!-- Heading 1 -->
<h1 class="heading-1">Main Title</h1>
<h1 class="heading-1-gradient">Gradient Title</h1>

<!-- Heading 2 -->
<h2 class="heading-2">Section Title</h2>
<h2 class="heading-2-gradient">Gradient Section</h2>

<!-- Heading 3 -->
<h3 class="heading-3">Subsection Title</h3>
<h3 class="heading-3-gradient">Gradient Subsection</h3>

<!-- Heading 4-6 -->
<h4 class="heading-4">Small Heading</h4>
<h5 class="heading-5">Smaller Heading</h5>
<h6 class="heading-6">Smallest Heading</h6>
```

### Body Text

```html
<!-- Text Sizes -->
<p class="text-xl">Extra Large Text</p>
<p class="text-lg">Large Text</p>
<p class="text-base">Base Text (default)</p>
<p class="text-sm">Small Text</p>
<p class="text-xs">Extra Small Text</p>
```

### Text Colors

```html
<p class="text-primary">Primary Color</p>
<p class="text-secondary">Secondary Color</p>
<p class="text-tertiary">Tertiary Color</p>
<p class="text-muted">Muted Color</p>
<p class="text-blue">Blue Color</p>
<p class="text-indigo">Indigo Color</p>
<p class="text-purple">Purple Color</p>
<p class="text-green">Green Color</p>
<p class="text-red">Red Color</p>
```

### Text Weights

```html
<p class="font-thin">Thin (100)</p>
<p class="font-light">Light (300)</p>
<p class="font-normal">Normal (400)</p>
<p class="font-medium">Medium (500)</p>
<p class="font-semibold">Semibold (600)</p>
<p class="font-bold">Bold (700)</p>
<p class="font-extrabold">Extrabold (800)</p>
```

### Text Alignment

```html
<p class="text-left">Left Aligned</p>
<p class="text-center">Center Aligned</p>
<p class="text-right">Right Aligned</p>
```

### Text Effects

```html
<!-- Gradient Text -->
<h1 class="text-gradient-blue">Blue Gradient</h1>
<h1 class="text-gradient-purple">Purple Gradient</h1>
<h1 class="text-gradient-rainbow">Rainbow Gradient</h1>

<!-- Transform -->
<p class="text-uppercase">UPPERCASE TEXT</p>
<p class="text-lowercase">lowercase text</p>
<p class="text-capitalize">Capitalize Text</p>
```

### Links

```html
<a href="#" class="link">Default Link</a>
<a href="#" class="link link-primary">Primary Link</a>
<a href="#" class="link link-secondary">Secondary Link</a>
```

---

## 🔘 Button Classes

### Basic Buttons

```html
<!-- Primary Button -->
<button class="btn btn-primary">Primary Button</button>

<!-- Secondary Button -->
<button class="btn btn-secondary">Secondary Button</button>

<!-- Outline Button -->
<button class="btn btn-outline">Outline Button</button>

<!-- Ghost Button -->
<button class="btn btn-ghost">Ghost Button</button>

<!-- Danger Button -->
<button class="btn btn-danger">Danger Button</button>

<!-- Success Button -->
<button class="btn btn-success">Success Button</button>
```

### Button Sizes

```html
<button class="btn btn-primary btn-sm">Small</button>
<button class="btn btn-primary btn-md">Medium (default)</button>
<button class="btn btn-primary btn-lg">Large</button>
<button class="btn btn-primary btn-xl">Extra Large</button>
```

### Button with Icons

```html
<!-- Icon on Left -->
<button class="btn btn-primary btn-icon-left">
  <svg class="btn-icon">...</svg>
  Button Text
</button>

<!-- Icon on Right -->
<button class="btn btn-primary btn-icon-right">
  <svg class="btn-icon">...</svg>
  Button Text
</button>

<!-- Icon Only -->
<button class="btn btn-primary btn-icon-only">
  <svg class="btn-icon">...</svg>
</button>
```

### Gradient Buttons

```html
<button class="btn btn-gradient-blue">Blue Gradient</button>
<button class="btn btn-gradient-purple">Purple Gradient</button>
<button class="btn btn-gradient-rainbow">Rainbow Gradient</button>
```

### Special Buttons

```html
<!-- Full Width -->
<button class="btn btn-primary btn-full">Full Width Button</button>

<!-- Glassmorphism -->
<button class="btn btn-glass">Glass Button</button>

<!-- Rounded -->
<button class="btn btn-primary btn-rounded">Rounded Button</button>

<!-- Loading State -->
<button class="btn btn-primary btn-loading">Loading...</button>
```

### Button Groups

```html
<div class="btn-group">
  <button class="btn btn-primary">Button 1</button>
  <button class="btn btn-primary">Button 2</button>
  <button class="btn btn-primary">Button 3</button>
</div>
```

---

## 🎨 Examples

### Hero Section

```html
<section>
  <h1 class="heading-1-gradient">Welcome to Naukari</h1>
  <p class="text-xl text-secondary">Find your dream job today</p>
  <button class="btn btn-primary btn-lg btn-full">
    Get Started
  </button>
</section>
```

### Card with Button

```html
<div class="card">
  <h3 class="heading-4">Job Title</h3>
  <p class="text-base text-secondary">Job description here...</p>
  <button class="btn btn-primary btn-md">
    Apply Now
  </button>
</div>
```

### Navigation Buttons

```html
<div class="btn-group">
  <button class="btn btn-outline btn-sm">Cancel</button>
  <button class="btn btn-primary btn-sm">Save</button>
</div>
```

### Icon Button Example

```html
<button class="btn btn-primary btn-icon-left btn-lg">
  <svg class="btn-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
  </svg>
  Add New
</button>
```

---

## 📱 Responsive Usage

Typography and buttons are automatically responsive. For custom responsive behavior:

```html
<!-- Responsive Heading -->
<h1 class="heading-1">Title</h1>
<!-- Automatically adjusts: 60px → 72px → 80px → 96px -->

<!-- Responsive Button -->
<button class="btn btn-primary btn-md">Button</button>
<!-- Automatically adjusts on mobile -->
```

---

## 🎯 Best Practices

1. **Use semantic HTML**: Always use proper heading tags (h1-h6)
2. **Consistent sizing**: Use the predefined size classes
3. **Accessibility**: Buttons should have proper focus states
4. **Loading states**: Use `btn-loading` for async operations
5. **Icon sizes**: Match icon size with button size (btn-icon-sm, btn-icon, btn-icon-lg)

---

## 🔧 Customization

All styles are in:
- `frontend/src/styles/typography.css`
- `frontend/src/styles/buttons.css`

Modify these files to customize colors, sizes, or add new variants.



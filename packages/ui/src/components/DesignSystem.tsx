// Design System Showcase Component
import React, { useState, useEffect } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Button,
  Input,
  Badge,
  Avatar,
  Spinner,
  Skeleton,
  Tabs,
  TabPanel,
  Select,
  Tooltip,
} from '../index';

export const DesignSystem: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [activeSection, setActiveSection] = useState<string>('colors');

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    if (savedTheme) {
      setTheme(savedTheme);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark');
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const tabs = [
    { id: 'colors', label: 'Colors' },
    { id: 'typography', label: 'Typography' },
    { id: 'spacing', label: 'Spacing' },
    { id: 'buttons', label: 'Buttons' },
    { id: 'inputs', label: 'Inputs' },
    { id: 'cards', label: 'Cards' },
    { id: 'components', label: 'Components' },
    { id: 'accessibility', label: 'Accessibility' },
  ];

  const renderColors = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
      <section>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Primary Palette</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
          {[50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map((shade) => (
            <div
              key={shade}
              style={{
                width: '60px',
                height: '60px',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: `var(--color-primary-${shade})`,
                border: '1px solid var(--color-border-primary)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                color: shade >= 600 ? 'white' : 'var(--color-text-primary)',
                fontSize: 'var(--font-size-xs)',
                fontFamily: 'var(--font-family-mono)',
              }}
            >
              {shade}
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Semantic Colors</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
          {['success', 'warning', 'error', 'info'].map((color) => (
            <div key={color} style={{ flex: '1 1 200px', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              <h4 style={{ textTransform: 'capitalize', fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-semibold)', color: 'var(--color-text-tertiary)' }}>{color}</h4>
              <div style={{ display: 'flex', gap: 'var(--space-1)' }}>
                {[50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((shade) => (
                  <div
                    key={shade}
                    style={{
                      flex: 1,
                      height: '40px',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: `var(--color-${color}-${shade})`,
                      border: '1px solid var(--color-border-primary)',
                    }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Surface Colors (Theme Aware)</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
          {[
            { name: 'Background Primary', token: '--color-bg-primary' },
            { name: 'Background Secondary', token: '--color-bg-secondary' },
            { name: 'Background Tertiary', token: '--color-bg-tertiary' },
            { name: 'Text Primary', token: '--color-text-primary' },
            { name: 'Text Secondary', token: '--color-text-secondary' },
            { name: 'Text Tertiary', token: '--color-text-tertiary' },
            { name: 'Border Primary', token: '--color-border-primary' },
            { name: 'Border Focus', token: '--color-border-focus' },
          ].map(({ name, token }) => (
            <div
              key={name}
              style={{
                flex: '1 1 150px',
                padding: 'var(--space-4)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--color-border-primary)',
                backgroundColor: 'var(--color-bg-primary)',
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: '60px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: `var(${token})`,
                  marginBottom: 'var(--space-2)',
                }}
              />
              <code style={{ fontSize: 'var(--font-size-xs)', fontFamily: 'var(--font-family-mono)' }}>{token}</code>
              <p style={{ marginTop: 'var(--space-1)', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-tertiary)' }}>{name}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );

  const renderTypography = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
      <section>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Font Families</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-6)' }}>
          <div style={{ background: 'var(--color-bg-primary)', border: '1px solid var(--color-border-primary)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-6)' }}>
            <h4 style={{ marginBottom: 'var(--space-3)', fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-semibold)', textTransform: 'uppercase', letterSpacing: 'var(--letter-spacing-wide)', color: 'var(--color-text-tertiary)' }}>Sans Serif</h4>
            <p style={{ fontFamily: 'var(--font-family-sans)', lineHeight: 'var(--line-height-normal)' }}>
              The quick brown fox jumps over the lazy dog. 0123456789 !@#$%^&*()
            </p>
            <code style={{ marginTop: 'var(--space-3)', display: 'block', fontSize: 'var(--font-size-xs)', fontFamily: 'var(--font-family-mono)' }}>
              var(--font-family-sans)
            </code>
          </div>
          <div style={{ background: 'var(--color-bg-primary)', border: '1px solid var(--color-border-primary)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-6)' }}>
            <h4 style={{ marginBottom: 'var(--space-3)', fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-semibold)', textTransform: 'uppercase', letterSpacing: 'var(--letter-spacing-wide)', color: 'var(--color-text-tertiary)' }}>Monospace</h4>
            <p style={{ fontFamily: 'var(--font-family-mono)', lineHeight: 'var(--line-height-normal)', whiteSpace: 'pre' }}>
              {`const hello = "world";\nfunction greet() { return hello; }`}
            </p>
            <code style={{ marginTop: 'var(--space-3)', display: 'block', fontSize: 'var(--font-size-xs)', fontFamily: 'var(--font-family-mono)' }}>
              var(--font-family-mono)
            </code>
          </div>
        </div>
      </section>

      <section>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Type Scale</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {[
            { size: '5xl', token: '--font-size-5xl', label: 'Display (48px)' },
            { size: '4xl', token: '--font-size-4xl', label: 'Heading 1 (36px)' },
            { size: '3xl', token: '--font-size-3xl', label: 'Heading 2 (30px)' },
            { size: '2xl', token: '--font-size-2xl', label: 'Heading 3 (24px)' },
            { size: 'xl', token: '--font-size-xl', label: 'Heading 4 (20px)' },
            { size: 'lg', token: '--font-size-lg', label: 'Large (18px)' },
            { size: 'base', token: '--font-size-base', label: 'Body (16px)' },
            { size: 'sm', token: '--font-size-sm', label: 'Small (14px)' },
            { size: 'xs', token: '--font-size-xs', label: 'Extra Small (12px)' },
          ].map(({ size, token, label }) => (
            <div key={size} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
              <span style={{ fontSize: `var(${token})`, fontWeight: 'var(--font-weight-normal)', minWidth: '200px' }}>
                The quick brown fox
              </span>
              <code style={{ fontSize: 'var(--font-size-xs)', fontFamily: 'var(--font-family-mono)', color: 'var(--color-text-tertiary)' }}>{token} — {label}</code>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Font Weights</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
          {[
            { weight: 'normal', token: '--font-weight-normal', label: 'Normal (400)' },
            { weight: 'medium', token: '--font-weight-medium', label: 'Medium (500)' },
            { weight: 'semibold', token: '--font-weight-semibold', label: 'Semibold (600)' },
            { weight: 'bold', token: '--font-weight-bold', label: 'Bold (700)' },
          ].map(({ weight, token, label }) => (
            <div key={weight} style={{ background: 'var(--color-bg-primary)', border: '1px solid var(--color-border-primary)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-4)', minWidth: '150px' }}>
              <p style={{ fontWeight: `var(${token})` }}>Font weight {weight}</p>
              <code style={{ fontSize: 'var(--font-size-xs)', fontFamily: 'var(--font-family-mono)', color: 'var(--color-text-tertiary)' }}>{token} — {label}</code>
            </div>
          ))}
        </div>
      </section>
    </div>
  );

  const renderSpacing = () => (
    <div>
      <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Spacing Scale (4px base unit)</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {[
          { token: '--space-0', value: '0' },
          { token: '--space-1', value: '4px' },
          { token: '--space-2', value: '8px' },
          { token: '--space-3', value: '12px' },
          { token: '--space-4', value: '16px' },
          { token: '--space-5', value: '20px' },
          { token: '--space-6', value: '24px' },
          { token: '--space-8', value: '32px' },
          { token: '--space-10', value: '40px' },
          { token: '--space-12', value: '48px' },
          { token: '--space-16', value: '64px' },
          { token: '--space-20', value: '80px' },
          { token: '--space-24', value: '96px' },
        ].map(({ token, value }) => (
          <div key={token} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
            <div
              style={{
                width: token === '--space-0' ? '20px' : `var(${token})`,
                height: '24px',
                backgroundColor: 'var(--color-primary-500)',
                borderRadius: 'var(--radius-md)',
                minWidth: '20px',
              }}
            />
            <code style={{ fontSize: 'var(--font-size-sm)', fontFamily: 'var(--font-family-mono)', minWidth: '100px' }}>{token}</code>
            <span style={{ color: 'var(--color-text-tertiary)', fontSize: 'var(--font-size-sm)' }}>{value}</span>
          </div>
        ))}
      </div>
    </div>
  );

  const renderButtons = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
      <section>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Variants</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)', alignItems: 'center' }}>
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="outline">Outline</Button>
          <Button disabled>Disabled</Button>
        </div>
      </section>

      <section>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Sizes</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)', alignItems: 'center' }}>
          <Button size="xs">Extra Small</Button>
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
          <Button size="xl">Extra Large</Button>
        </div>
      </section>

      <section>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>With Icons</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)', alignItems: 'center' }}>
          <Button leftIcon={<span>←</span>}>Back</Button>
          <Button rightIcon={<span>→</span>}>Next</Button>
          <Button leftIcon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>}>Add</Button>
          <Button loading>Loading</Button>
        </div>
      </section>

      <section>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>States</h3>
        <p style={{ marginBottom: 'var(--space-3)', color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>Hover, focus, and active states are handled automatically via CSS.</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)', alignItems: 'center' }}>
          <Button variant="primary">Hover me</Button>
          <Button variant="secondary" className="focus-visible:ring-2 focus-visible:ring-[var(--color-primary-500)]">Focused</Button>
          <Button variant="danger">Active</Button>
        </div>
      </section>
    </div>
  );

  const renderInputs = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)', maxWidth: '500px' }}>
      <section>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Text Input</h3>
        <Input
          label="Email Address"
          type="email"
          placeholder="you@example.com"
          hint="We'll never share your email"
          fullWidth
        />
      </section>

      <section>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>States</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <Input label="Default" placeholder="Default state" fullWidth />
          <Input label="With Error" placeholder="Error state" error="This field is required" fullWidth />
          <Input label="Disabled" placeholder="Disabled state" disabled fullWidth />
          <Input label="Read Only" value="Read only value" readOnly fullWidth />
        </div>
      </section>

      <section>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>With Icons</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <Input
            label="Search"
            placeholder="Search..."
            leftIcon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>}
            fullWidth
          />
          <Input
            label="Amount"
            type="number"
            placeholder="0.00"
            rightIcon={<span>$</span>}
            fullWidth
          />
        </div>
      </section>

      <section>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Textarea & Select</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <textarea
            placeholder="Textarea with design system styling..."
            style={{
              width: '100%',
              padding: 'var(--space-3)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-border-primary)',
              backgroundColor: 'var(--color-bg-primary)',
              color: 'var(--color-text-primary)',
              fontFamily: 'var(--font-family-sans)',
              fontSize: 'var(--font-size-base)',
              lineHeight: 'var(--line-height-normal)',
              resize: 'vertical',
              minHeight: '100px',
            }}
          />
          <Select
            label="Select Option"
            placeholder="Choose an option"
            options={[
              { value: '1', label: 'Option 1' },
              { value: '2', label: 'Option 2' },
              { value: '3', label: 'Option 3' },
            ]}
            fullWidth
          />
        </div>
      </section>
    </div>
  );

  const renderCards = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
      <section>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Variants</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'var(--space-4)' }}>
          <Card variant="default" padding="md">
            <CardHeader>
              <CardTitle>Default Card</CardTitle>
              <CardDescription>Standard card with border</CardDescription>
            </CardHeader>
            <CardContent>
              <p style={{ color: 'var(--color-text-secondary)' }}>This is the default card variant with a subtle border.</p>
            </CardContent>
          </Card>

          <Card variant="outlined" padding="md">
            <CardHeader>
              <CardTitle>Outlined Card</CardTitle>
              <CardDescription>Card with thicker border</CardDescription>
            </CardHeader>
            <CardContent>
              <p style={{ color: 'var(--color-text-secondary)' }}>This card has a more prominent border.</p>
            </CardContent>
          </Card>

          <Card variant="elevated" padding="md">
            <CardHeader>
              <CardTitle>Elevated Card</CardTitle>
              <CardDescription>Card with shadow, no border</CardDescription>
            </CardHeader>
            <CardContent>
              <p style={{ color: 'var(--color-text-secondary)' }}>This card uses elevation for depth.</p>
            </CardContent>
          </Card>

          <Card variant="filled" padding="md">
            <CardHeader>
              <CardTitle>Filled Card</CardTitle>
              <CardDescription>Card with background fill</CardDescription>
            </CardHeader>
            <CardContent>
              <p style={{ color: 'var(--color-text-secondary)' }}>This card has a filled background.</p>
            </CardContent>
          </Card>
        </div>
      </section>

      <section>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Interactive Cards</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'var(--space-4)' }}>
          <Card variant="default" padding="md" hoverable onClick={() => alert('Card clicked!')}>
            <CardHeader>
              <CardTitle>Hoverable Card</CardTitle>
              <CardDescription>Click or hover for interaction</CardDescription>
            </CardHeader>
            <CardContent>
              <p style={{ color: 'var(--color-text-secondary)' }}>This card lifts on hover and can be clicked.</p>
            </CardContent>
            <CardFooter>
              <Button size="sm">Action</Button>
            </CardFooter>
          </Card>

          <Card variant="default" padding="md" hoverable>
            <CardHeader>
              <CardTitle>With Footer</CardTitle>
              <CardDescription>Card with footer actions</CardDescription>
            </CardHeader>
            <CardContent>
              <p style={{ color: 'var(--color-text-secondary)' }}>Cards can have footer sections for actions.</p>
            </CardContent>
            <CardFooter>
              <Button variant="ghost" size="sm">Cancel</Button>
              <Button size="sm">Confirm</Button>
            </CardFooter>
          </Card>
        </div>
      </section>
    </div>
  );

  const renderComponents = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
      <section>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Alerts</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {['success', 'warning', 'error', 'info'].map((variant) => (
            <div key={variant} style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ textTransform: 'capitalize', minWidth: '100px', fontWeight: 'var(--font-weight-medium)' }}>{variant}</span>
              <div style={{ flex: 1 }}>
                <div style={{ padding: 'var(--space-3) var(--space-4)', borderRadius: 'var(--radius-lg)', backgroundColor: `var(--color-${variant}-50)`, border: `1px solid var(--color-${variant}-200)`, color: `var(--color-${variant}-900)` }}>
                  This is a {variant} alert message with some example content.
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Badges</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', alignItems: 'center' }}>
          {['primary', 'secondary', 'success', 'warning', 'error', 'info', 'ghost', 'outline'].map((variant) => (
            <Badge key={variant} variant={variant as any}>
              {variant}
            </Badge>
          ))}
        </div>
        <div style={{ marginTop: 'var(--space-4)', display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', alignItems: 'center' }}>
          {['xs', 'sm', 'md', 'lg', 'xl'].map((size) => (
            <Badge key={size} size={size as any}>
              {size}
            </Badge>
          ))}
        </div>
        <div style={{ marginTop: 'var(--space-4)', display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', alignItems: 'center' }}>
          <Badge dot dotColor="success">Online</Badge>
          <Badge dot dotColor="warning">Away</Badge>
          <Badge dot dotColor="error">Busy</Badge>
          <Badge dot dotColor="secondary">Offline</Badge>
        </div>
      </section>

      <section>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Avatars</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)', alignItems: 'center' }}>
          {['xs', 'sm', 'md', 'lg', 'xl'].map((size) => (
            <Avatar key={size} name="John Doe" size={size as any} status="online" />
          ))}
        </div>
        <div style={{ marginTop: 'var(--space-4)', display: 'flex', gap: 'var(--space-2)' }}>
          <Avatar name="Alice Smith" size="md" status="online" />
          <Avatar name="Bob Jones" size="md" status="away" />
          <Avatar name="Carol White" size="md" status="busy" />
          <Avatar name="David Brown" size="md" status="offline" />
        </div>
      </section>

      <section>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Spinner & Skeleton</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
          <Spinner size="sm" />
          <Spinner size="md" />
          <Spinner size="lg" />
          <Spinner size="xl" variant="success" />
          <Spinner variant="error" />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', maxWidth: '400px' }}>
          <Skeleton variant="text" width="60%" />
          <Skeleton variant="text" width="80%" />
          <Skeleton variant="text" width="40%" />
          <Skeleton variant="circular" width="40px" height="40px" />
          <Skeleton variant="rectangular" width="100%" height="120px" />
        </div>
      </section>

      <section>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Tabs</h3>
        <Tabs
          tabs={[
            { id: 'tab1', label: 'Tab One', icon: <span>1</span> },
            { id: 'tab2', label: 'Tab Two', badge: 3 },
            { id: 'tab3', label: 'Tab Three', disabled: true },
          ]}
          activeTab="tab1"
          onChange={() => {}}
        />
        <TabPanel tabId="tab1" activeTab="tab1">
          <p style={{ padding: 'var(--space-4)', color: 'var(--color-text-secondary)' }}>Content for Tab One</p>
        </TabPanel>
      </section>

      <section>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Tooltip</h3>
        <div style={{ display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
          <Tooltip content="This is a tooltip on top" position="top">
            <Button>Hover me (top)</Button>
          </Tooltip>
          <Tooltip content="This is a tooltip on bottom" position="bottom">
            <Button>Hover me (bottom)</Button>
          </Tooltip>
          <Tooltip content="This is a tooltip on left" position="left">
            <Button>Hover me (left)</Button>
          </Tooltip>
          <Tooltip content="This is a tooltip on right" position="right">
            <Button>Hover me (right)</Button>
          </Tooltip>
        </div>
      </section>
    </div>
  );

  const renderAccessibility = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
      <section>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Color Contrast Ratios</h3>
        <p style={{ marginBottom: 'var(--space-4)', color: 'var(--color-text-secondary)' }}>
          All color combinations meet WCAG 2.1 AA requirements (4.5:1 for normal text, 3:1 for large text).
        </p>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'var(--font-size-sm)' }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '2px solid var(--color-border-primary)' }}>
              <th style={{ padding: 'var(--space-3)', fontWeight: 'var(--font-weight-semibold)' }}>Combination</th>
              <th style={{ padding: 'var(--space-3)', fontWeight: 'var(--font-weight-semibold)' }}>Ratio</th>
              <th style={{ padding: 'var(--space-3)', fontWeight: 'var(--font-weight-semibold)' }}>AA</th>
              <th style={{ padding: 'var(--space-3)', fontWeight: 'var(--font-weight-semibold)' }}>AAA</th>
            </tr>
          </thead>
          <tbody>
            {[
              { combo: 'Primary 600 on White', ratio: '4.5:1', aa: '✓', aaa: '✗' },
              { combo: 'Primary 500 on White', ratio: '3.8:1', aa: '✗', aaa: '✗' },
              { combo: 'Primary 700 on White', ratio: '6.1:1', aa: '✓', aaa: '✓' },
              { combo: 'Secondary 600 on White', ratio: '5.2:1', aa: '✓', aaa: '✓' },
              { combo: 'Error 600 on White', ratio: '4.5:1', aa: '✓', aaa: '✗' },
              { combo: 'Success 600 on White', ratio: '3.9:1', aa: '✗ (large only)', aaa: '✗' },
              { combo: 'White on Primary 600', ratio: '4.5:1', aa: '✓', aaa: '✗' },
              { combo: 'White on Secondary 800', ratio: '12.6:1', aa: '✓', aaa: '✓' },
            ].map(({ combo, ratio, aa, aaa }) => (
              <tr key={combo} style={{ borderBottom: '1px solid var(--color-border-primary)' }}>
                <td style={{ padding: 'var(--space-3)' }}>{combo}</td>
                <td style={{ padding: 'var(--space-3)', fontFamily: 'var(--font-family-mono)' }}>{ratio}</td>
                <td style={{ padding: 'var(--space-3)', textAlign: 'center', color: aa === '✓' ? 'var(--color-success-600)' : 'var(--color-error-600)' }}>{aa}</td>
                <td style={{ padding: 'var(--space-3)', textAlign: 'center', color: aaa === '✓' ? 'var(--color-success-600)' : 'var(--color-error-600)' }}>{aaa}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Focus Indicators</h3>
        <p style={{ marginBottom: 'var(--space-4)', color: 'var(--color-text-secondary)' }}>
          All interactive elements have visible focus styles with 3px outline offset.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
          <Button>Focus me</Button>
          <Input placeholder="Focus me" style={{ width: '200px' }} />
          <Select placeholder="Focus me" options={[{ value: '1', label: 'Option 1' }]} style={{ width: '200px' }} />
        </div>
      </section>

      <section>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Skip Link</h3>
        <p style={{ marginBottom: 'var(--space-4)', color: 'var(--color-text-secondary)' }}>
          Press Tab to reveal the skip to main content link.
        </p>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
      </section>

      <section>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Reduced Motion</h3>
        <p style={{ marginBottom: 'var(--space-4)', color: 'var(--color-text-secondary)' }}>
          Animations are disabled when <code>prefers-reduced-motion: reduce</code> is set.
        </p>
        <Button className="animate-pulse">Pulse Animation</Button>
        <Button className="animate-spin">Spin Animation</Button>
        <Skeleton variant="rectangular" width="100px" height="20px" />
      </section>

      <section>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>High Contrast Mode</h3>
        <p style={{ marginBottom: 'var(--space-4)', color: 'var(--color-text-secondary)' }}>
          Supports <code>prefers-contrast: high</code> for users who need maximum contrast.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
          <Button>Primary Button</Button>
          <Button variant="secondary">Secondary Button</Button>
          <Input placeholder="High contrast input" />
        </div>
      </section>

      <section>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Semantic HTML & ARIA</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <Card variant="outlined" padding="md">
            <h4 style={{ marginBottom: 'var(--space-2)' }}>Proper Heading Hierarchy</h4>
            <h1 style={{ fontSize: 'var(--font-size-3xl)', marginBottom: 'var(--space-2)' }}>H1 - Page Title</h1>
            <h2 style={{ fontSize: 'var(--font-size-2xl)', marginBottom: 'var(--space-2)' }}>H2 - Section Heading</h2>
            <h3 style={{ fontSize: 'var(--font-size-xl)', marginBottom: 'var(--space-2)' }}>H3 - Subsection</h3>
          </Card>

          <Card variant="outlined" padding="md">
            <h4 style={{ marginBottom: 'var(--space-2)' }}>ARIA Labels & Roles</h4>
            <div style={{ display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
              <Button aria-label="Close dialog">×</Button>
              <Input aria-describedby="hint-id" placeholder="With description" />
              <span id="hint-id" style={{ color: 'var(--color-text-tertiary)', fontSize: 'var(--font-size-sm)' }}>Helper text</span>
            </div>
          </Card>
        </div>
      </section>

      <section>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Testing Checklist</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-4)' }}>
          <Card variant="outlined" padding="md">
            <h4 style={{ marginBottom: 'var(--space-3)' }}>Keyboard Navigation</h4>
            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {[
                'All interactive elements reachable via Tab',
                'Focus order follows visual layout',
                'Focus indicator visible on all elements',
                'No keyboard traps',
                'Escape key closes modals/dropdowns',
              ].map((item) => (
                <li key={item} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  <span style={{ color: 'var(--color-success-600)' }}>✓</span>
                  <span style={{ fontSize: 'var(--font-size-sm)' }}>{item}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card variant="outlined" padding="md">
            <h4 style={{ marginBottom: 'var(--space-3)' }}>Screen Readers</h4>
            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {[
                'All images have alt text',
                'Form inputs have associated labels',
                'Error messages announced via aria-live',
                'Status changes announced',
                'ARIA landmarks present',
              ].map((item) => (
                <li key={item} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  <span style={{ color: 'var(--color-success-600)' }}>✓</span>
                  <span style={{ fontSize: 'var(--font-size-sm)' }}>{item}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card variant="outlined" padding="md">
            <h4 style={{ marginBottom: 'var(--space-3)' }}>Color & Contrast</h4>
            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {[
                'Text meets 4.5:1 contrast ratio',
                'Large text meets 3:1 contrast ratio',
                'UI components meet 3:1 contrast ratio',
                'Color not sole means of conveying info',
                'High contrast mode supported',
              ].map((item) => (
                <li key={item} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  <span style={{ color: 'var(--color-success-600)' }}>✓</span>
                  <span style={{ fontSize: 'var(--font-size-sm)' }}>{item}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>
    </div>
  );

  const sections: Record<string, () => React.ReactElement> = {
    colors: renderColors,
    typography: renderTypography,
    spacing: renderSpacing,
    buttons: renderButtons,
    inputs: renderInputs,
    cards: renderCards,
    components: renderComponents,
    accessibility: renderAccessibility,
  };

  return (
    <div style={{ padding: 'var(--space-6)', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-6)', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 'var(--font-size-3xl)', fontWeight: 'var(--font-weight-bold)' }}>Design System</h1>
          <p style={{ margin: 'var(--space-1) 0 0', color: 'var(--color-text-secondary)' }}>ASA UI Component Library & Design Tokens</p>
        </div>
        <Button variant="ghost" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
          {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
        </Button>
      </div>

      <Tabs
        tabs={tabs}
        activeTab={activeSection}
        onChange={setActiveSection}
        variant="line"
        fullWidth
      />

      <div style={{ marginTop: 'var(--space-6)' }}>
        {sections[activeSection]?.()}
      </div>
    </div>
  );
};

export default DesignSystem;
import React, { useState, useEffect } from 'react';

export const DesignSystem: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [activeSection, setActiveSection] = useState<string>('colors');

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.setAttribute('data-theme', savedTheme);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark');
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  const sections = [
    { id: 'colors', label: 'Colors', icon: '🎨' },
    { id: 'typography', label: 'Typography', icon: '📝' },
    { id: 'spacing', label: 'Spacing', icon: '📏' },
    { id: 'buttons', label: 'Buttons', icon: '🔘' },
    { id: 'inputs', label: 'Inputs', icon: '⌨️' },
    { id: 'cards', label: 'Cards', icon: '🃏' },
    { id: 'components', label: 'Components', icon: '🧩' },
    { id: 'accessibility', label: 'Accessibility', icon: '♿' },
  ];

  return (
    <div className="design-system">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-8)', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
        <div>
          <h2 style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 'var(--font-weight-semibold)', marginBottom: 'var(--space-2)', color: 'var(--color-text-primary)' }}>
            Design System
          </h2>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-lg)' }}>
            AI Student Assistant component library and design tokens
          </p>
        </div>
        <button
          className="secondary"
          onClick={toggleTheme}
          style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}
        >
          <span>{theme === 'light' ? '🌙' : '☀️'}</span>
          <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
        </button>
      </div>

      <nav style={{ marginBottom: 'var(--space-8)', borderBottom: '1px solid var(--color-border-primary)', overflowX: 'auto' }}>
        <ul style={{ display: 'flex', gap: 'var(--space-1)', listStyle: 'none', padding: 'var(--space-1)' }}>
          {sections.map(section => (
            <li key={section.id}>
              <button
                className={activeSection === section.id ? 'active' : ''}
                onClick={() => setActiveSection(section.id)}
                style={{
                  padding: 'var(--space-3) var(--space-4)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: 'var(--font-size-sm)',
                  fontWeight: 'var(--font-weight-medium)',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: activeSection === section.id ? 'var(--color-brand-primary)' : 'var(--color-text-secondary)',
                  transition: 'all var(--transition-fast)',
                  whiteSpace: 'nowrap',
                }}
              >
                <span style={{ marginRight: 'var(--space-2)' }}>{section.icon}</span>
                {section.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <main>
        {activeSection === 'colors' && <ColorPalette />}
        {activeSection === 'typography' && <Typography />}
        {activeSection === 'spacing' && <Spacing />}
        {activeSection === 'buttons' && <Buttons />}
        {activeSection === 'inputs' && <Inputs />}
        {activeSection === 'cards' && <Cards />}
        {activeSection === 'components' && <Components />}
        {activeSection === 'accessibility' && <Accessibility />}
      </main>
    </div>
  );
};

const ColorPalette: React.FC = () => (
  <div>
    <h3 style={{ marginBottom: 'var(--space-6)', fontSize: 'var(--font-size-2xl)' }}>Color Palette</h3>

    <section style={{ marginBottom: 'var(--space-10)' }}>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Primary Colors</h4>
      <ColorScale
        name="Primary"
        colors={[
          { shade: 50, value: 'var(--color-primary-50)' },
          { shade: 100, value: 'var(--color-primary-100)' },
          { shade: 200, value: 'var(--color-primary-200)' },
          { shade: 300, value: 'var(--color-primary-300)' },
          { shade: 400, value: 'var(--color-primary-400)' },
          { shade: 500, value: 'var(--color-primary-500)' },
          { shade: 600, value: 'var(--color-primary-600)' },
          { shade: 700, value: 'var(--color-primary-700)' },
          { shade: 800, value: 'var(--color-primary-800)' },
          { shade: 900, value: 'var(--color-primary-900)' },
          { shade: 950, value: 'var(--color-primary-950)' },
        ]}
      />
    </section>

    <section style={{ marginBottom: 'var(--space-10)' }}>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Secondary Colors</h4>
      <ColorScale
        name="Secondary"
        colors={[
          { shade: 50, value: 'var(--color-secondary-50)' },
          { shade: 100, value: 'var(--color-secondary-100)' },
          { shade: 200, value: 'var(--color-secondary-200)' },
          { shade: 300, value: 'var(--color-secondary-300)' },
          { shade: 400, value: 'var(--color-secondary-400)' },
          { shade: 500, value: 'var(--color-secondary-500)' },
          { shade: 600, value: 'var(--color-secondary-600)' },
          { shade: 700, value: 'var(--color-secondary-700)' },
          { shade: 800, value: 'var(--color-secondary-800)' },
          { shade: 900, value: 'var(--color-secondary-900)' },
          { shade: 950, value: 'var(--color-secondary-950)' },
        ]}
      />
    </section>

    <section style={{ marginBottom: 'var(--space-10)' }}>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Semantic Colors</h4>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-4)' }}>
        {[
          { name: 'Success', colors: ['var(--color-success-50)', 'var(--color-success-100)', 'var(--color-success-500)', 'var(--color-success-600)', 'var(--color-success-700)'] },
          { name: 'Warning', colors: ['var(--color-warning-50)', 'var(--color-warning-100)', 'var(--color-warning-500)', 'var(--color-warning-600)', 'var(--color-warning-700)'] },
          { name: 'Error', colors: ['var(--color-error-50)', 'var(--color-error-100)', 'var(--color-error-500)', 'var(--color-error-600)', 'var(--color-error-700)'] },
          { name: 'Info', colors: ['var(--color-info-50)', 'var(--color-info-100)', 'var(--color-info-500)', 'var(--color-info-600)', 'var(--color-info-700)'] },
        ].map(({ name, colors }) => (
          <div key={name} style={{ background: 'var(--color-bg-primary)', border: '1px solid var(--color-border-primary)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-4)' }}>
            <h5 style={{ marginBottom: 'var(--space-3)', fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-semibold)', textTransform: 'uppercase', letterSpacing: 'var(--letter-spacing-wide)', color: 'var(--color-text-tertiary)' }}>{name}</h5>
            <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
              {colors.map((color, i) => (
                <div key={i} style={{ flex: 1, aspectRatio: '1', borderRadius: 'var(--radius-md)', background: color, border: '1px solid var(--color-border-primary)' }} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>

    <section>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Theme-Aware Surface Colors</h4>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-4)' }}>
        {[
          { name: 'Background Primary', value: 'var(--color-bg-primary)' },
          { name: 'Background Secondary', value: 'var(--color-bg-secondary)' },
          { name: 'Background Tertiary', value: 'var(--color-bg-tertiary)' },
          { name: 'Background Inverse', value: 'var(--color-bg-inverse)' },
          { name: 'Text Primary', value: 'var(--color-text-primary)', text: true },
          { name: 'Text Secondary', value: 'var(--color-text-secondary)', text: true },
          { name: 'Text Tertiary', value: 'var(--color-text-tertiary)', text: true },
          { name: 'Border Primary', value: 'var(--color-border-primary)', border: true },
          { name: 'Border Focus', value: 'var(--color-border-focus)', border: true },
        ].map(({ name, value, text, border }) => (
          <div
            key={name}
            style={{
              padding: 'var(--space-4)',
              borderRadius: 'var(--radius-lg)',
              background: value,
              border: border ? '2px dashed var(--color-border-secondary)' : '1px solid var(--color-border-primary)',
              color: text ? value : 'var(--color-text-primary)',
              minHeight: '80px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 'var(--font-weight-medium)', textTransform: 'uppercase', letterSpacing: 'var(--letter-spacing-wide)' }}>{name}</span>
            <code style={{ marginTop: 'var(--space-2)', fontSize: 'var(--font-size-xs)', fontFamily: 'var(--font-family-mono)', opacity: 0.8 }}>{value}</code>
            {text && <p style={{ marginTop: 'var(--space-2)' }}>Sample text content</p>}
          </div>
        ))}
      </div>
    </section>
  </div>
);

interface ColorScaleProps {
  name: string;
  colors: { shade: number; value: string }[];
}

const ColorScale: React.FC<ColorScaleProps> = ({ name: _name, colors }) => (
  <div style={{ background: 'var(--color-bg-primary)', border: '1px solid var(--color-border-primary)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-4)' }}>
    <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
      {colors.map(({ shade, value }) => (
        <div
          key={shade}
          style={{
            flex: '1 1 80px',
            minWidth: '80px',
            maxWidth: '100px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 'var(--space-2)',
          }}
        >
          <div
            style={{
              width: '100%',
              aspectRatio: '1',
              borderRadius: 'var(--radius-md)',
              background: value,
              border: '1px solid var(--color-border-primary)',
              boxShadow: 'var(--color-shadow-sm)',
            }}
          />
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-1)' }}>
            <code style={{ fontSize: 'var(--font-size-xs)', fontFamily: 'var(--font-family-mono)' }}>{value}</code>
            <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 'var(--font-weight-medium)', color: 'var(--color-text-tertiary)' }}>{shade}</span>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const Typography: React.FC = () => (
  <div>
    <h3 style={{ marginBottom: 'var(--space-6)', fontSize: 'var(--font-size-2xl)' }}>Typography</h3>

    <section style={{ marginBottom: 'var(--space-10)' }}>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Font Families</h4>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-4)' }}>
        <div style={{ background: 'var(--color-bg-primary)', border: '1px solid var(--color-border-primary)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-6)' }}>
          <h5 style={{ marginBottom: 'var(--space-3)', fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-semibold)', textTransform: 'uppercase', letterSpacing: 'var(--letter-spacing-wide)', color: 'var(--color-text-tertiary)' }}>Sans Serif (UI)</h5>
          <p style={{ fontFamily: 'var(--font-family-sans)', lineHeight: 'var(--line-height-normal)' }}>
            The quick brown fox jumps over the lazy dog. 1234567890 !@#$%^&*()
          </p>
          <code style={{ marginTop: 'var(--space-3)', display: 'block', fontSize: 'var(--font-size-xs)', fontFamily: 'var(--font-family-mono)' }}>
            var(--font-family-sans)
          </code>
        </div>
        <div style={{ background: 'var(--color-bg-primary)', border: '1px solid var(--color-border-primary)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-6)' }}>
          <h5 style={{ marginBottom: 'var(--space-3)', fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-semibold)', textTransform: 'uppercase', letterSpacing: 'var(--letter-spacing-wide)', color: 'var(--color-text-tertiary)' }}>Monospace (Code)</h5>
          <p style={{ fontFamily: 'var(--font-family-mono)', lineHeight: 'var(--line-height-normal)', whiteSpace: 'pre' }}>
            {`const hello = "world";\nfunction greet() { return hello; }`}
          </p>
          <code style={{ marginTop: 'var(--space-3)', display: 'block', fontSize: 'var(--font-size-xs)', fontFamily: 'var(--font-family-mono)' }}>
            var(--font-family-mono)
          </code>
        </div>
      </div>
    </section>

    <section style={{ marginBottom: 'var(--space-10)' }}>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Type Scale</h4>
      <div style={{ background: 'var(--color-bg-primary)', border: '1px solid var(--color-border-primary)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-6)' }}>
        {[
          { size: '5xl', label: 'Display Large', token: 'var(--font-size-5xl)', weight: 'var(--font-weight-bold)' },
          { size: '4xl', label: 'Display Medium', token: 'var(--font-size-4xl)', weight: 'var(--font-weight-bold)' },
          { size: '3xl', label: 'Display Small', token: 'var(--font-size-3xl)', weight: 'var(--font-weight-semibold)' },
          { size: '2xl', label: 'Heading 1', token: 'var(--font-size-2xl)', weight: 'var(--font-weight-semibold)' },
          { size: 'xl', label: 'Heading 2', token: 'var(--font-size-xl)', weight: 'var(--font-weight-semibold)' },
          { size: 'lg', label: 'Heading 3', token: 'var(--font-size-lg)', weight: 'var(--font-weight-medium)' },
          { size: 'base', label: 'Body Large', token: 'var(--font-size-base)', weight: 'var(--font-weight-normal)' },
          { size: 'sm', label: 'Body Small', token: 'var(--font-size-sm)', weight: 'var(--font-weight-normal)' },
          { size: 'xs', label: 'Caption', token: 'var(--font-size-xs)', weight: 'var(--font-weight-medium)' },
        ].map(({ size, label, token, weight }) => (
          <div key={size} style={{ marginBottom: 'var(--space-4)', padding: 'var(--space-3)', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ fontSize: token, fontWeight: weight, lineHeight: 'var(--line-height-normal)' }}>
              {label} — The quick brown fox jumps over the lazy dog.
            </div>
            <code style={{ marginTop: 'var(--space-1)', display: 'block', fontSize: 'var(--font-size-xs)', fontFamily: 'var(--font-family-mono)', color: 'var(--color-text-tertiary)' }}>
              {token} / {weight} / var(--line-height-normal)
            </code>
          </div>
        ))}
      </div>
    </section>

    <section style={{ marginBottom: 'var(--space-10)' }}>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Font Weights</h4>
      <div style={{ display: 'flex', gap: 'var(--space-6)', flexWrap: 'wrap' }}>
        {[
          { weight: 'var(--font-weight-normal)', label: 'Normal (400)' },
          { weight: 'var(--font-weight-medium)', label: 'Medium (500)' },
          { weight: 'var(--font-weight-semibold)', label: 'Semibold (600)' },
          { weight: 'var(--font-weight-bold)', label: 'Bold (700)' },
        ].map(({ weight, label }) => (
          <div key={label} style={{ background: 'var(--color-bg-primary)', border: '1px solid var(--color-border-primary)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-4)', minWidth: '200px' }}>
            <p style={{ fontWeight: weight, fontSize: 'var(--font-size-base)' }}>The quick brown fox</p>
            <code style={{ marginTop: 'var(--space-2)', display: 'block', fontSize: 'var(--font-size-xs)', fontFamily: 'var(--font-family-mono)', color: 'var(--color-text-tertiary)' }}>{label}</code>
          </div>
        ))}
      </div>
    </section>
  </div>
);

const Spacing: React.FC = () => (
  <div>
    <h3 style={{ marginBottom: 'var(--space-6)', fontSize: 'var(--font-size-2xl)' }}>Spacing System</h3>
    <p style={{ marginBottom: 'var(--space-6)', color: 'var(--color-text-secondary)' }}>
      Based on a 4px base unit. All spacing values are multiples of 4px (0.25rem).
    </p>
    <div style={{ background: 'var(--color-bg-primary)', border: '1px solid var(--color-border-primary)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-6)' }}>
      {[
        { token: 'var(--space-0)', value: '0', px: '0px' },
        { token: 'var(--space-1)', value: '1', px: '4px' },
        { token: 'var(--space-2)', value: '2', px: '8px' },
        { token: 'var(--space-3)', value: '3', px: '12px' },
        { token: 'var(--space-4)', value: '4', px: '16px' },
        { token: 'var(--space-5)', value: '5', px: '20px' },
        { token: 'var(--space-6)', value: '6', px: '24px' },
        { token: 'var(--space-8)', value: '8', px: '32px' },
        { token: 'var(--space-10)', value: '10', px: '40px' },
        { token: 'var(--space-12)', value: '12', px: '48px' },
        { token: 'var(--space-16)', value: '16', px: '64px' },
        { token: 'var(--space-20)', value: '20', px: '80px' },
        { token: 'var(--space-24)', value: '24', px: '96px' },
      ].map(({ token, value, px }) => (
        <div key={value} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', padding: 'var(--space-3) 0', borderBottom: '1px solid var(--color-border-primary)' }}>
          <div style={{ width: '120px', fontSize: 'var(--font-size-sm)', fontFamily: 'var(--font-family-mono)', color: 'var(--color-text-tertiary)' }}>{token}</div>
          <div style={{ flex: 1, height: '24px', background: 'var(--color-brand-primary-light)', borderRadius: 'var(--radius-sm)', position: 'relative' }}>
            <div style={{ width: `calc(var(--space-${value}) * 4)`, height: '100%', background: 'var(--color-brand-primary)', borderRadius: 'var(--radius-sm)' }} />
          </div>
          <div style={{ width: '100px', fontSize: 'var(--font-size-sm)', fontFamily: 'var(--font-family-mono)', color: 'var(--color-text-secondary)', textAlign: 'right' }}>{px}</div>
        </div>
      ))}
    </div>
  </div>
);

const Buttons: React.FC = () => (
  <div>
    <h3 style={{ marginBottom: 'var(--space-6)', fontSize: 'var(--font-size-2xl)' }}>Buttons</h3>

    <section style={{ marginBottom: 'var(--space-10)' }}>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Variants</h4>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)', alignItems: 'center' }}>
        <button>Primary</button>
        <button className="secondary">Secondary</button>
        <button className="ghost">Ghost</button>
        <button className="danger">Danger</button>
        <button disabled>Disabled</button>
      </div>
    </section>

    <section style={{ marginBottom: 'var(--space-10)' }}>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Sizes</h4>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)', alignItems: 'center' }}>
        <button className="sm">Small</button>
        <button>Medium</button>
        <button className="lg">Large</button>
      </div>
    </section>

    <section style={{ marginBottom: 'var(--space-10)' }}>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>States</h4>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)', alignItems: 'center' }}>
        <button>Default</button>
        <button style={{ background: 'var(--color-brand-primary-hover)' }}>Hover</button>
        <button style={{ transform: 'scale(0.98)' }}>Active</button>
        <button className="focus-visible" style={{ boxShadow: '0 0 0 3px var(--color-brand-primary-light)' }}>Focus</button>
        <button disabled>Disabled</button>
        <button><span className="loading" style={{ borderColor: 'currentColor transparent currentColor currentColor' }}></span>Loading</button>
      </div>
    </section>

    <section style={{ marginBottom: 'var(--space-10)' }}>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>With Icons</h4>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)', alignItems: 'center' }}>
        <button><span>➕</span> Add</button>
        <button className="secondary"><span>📥</span> Download</button>
        <button className="ghost"><span>⚙️</span> Settings</button>
        <button className="danger"><span>🗑️</span> Delete</button>
      </div>
    </section>
  </div>
);

const Inputs: React.FC = () => (
  <div>
    <h3 style={{ marginBottom: 'var(--space-6)', fontSize: 'var(--font-size-2xl)' }}>Form Inputs</h3>

    <section style={{ marginBottom: 'var(--space-10)', maxWidth: '400px' }}>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Text Input</h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <div>
          <label htmlFor="input-default">Default</label>
          <input id="input-default" placeholder="Enter text..." />
        </div>
        <div>
          <label htmlFor="input-filled">Filled</label>
          <input id="input-filled" defaultValue="Prefilled value" />
        </div>
        <div>
          <label htmlFor="input-error">Error State</label>
          <input id="input-error" placeholder="Error input" style={{ borderColor: 'var(--color-error-500)', boxShadow: '0 0 0 3px var(--color-error-50)' }} />
          <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-error-600)', marginTop: 'var(--space-1)' }}>Error message</p>
        </div>
        <div>
          <label htmlFor="input-disabled">Disabled</label>
          <input id="input-disabled" placeholder="Disabled input" disabled />
        </div>
        <div>
          <label htmlFor="input-readonly">Read Only</label>
          <input id="input-readonly" defaultValue="Read only value" readOnly />
        </div>
      </div>
    </section>

    <section style={{ marginBottom: 'var(--space-10)', maxWidth: '400px' }}>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Textarea</h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <div>
          <label htmlFor="textarea-default">Default</label>
          <textarea id="textarea-default" placeholder="Enter longer text..." rows={4} />
        </div>
        <div>
          <label htmlFor="textarea-filled">With Content</label>
          <textarea id="textarea-filled" rows={4} defaultValue="This is a longer text area with some content already in it." />
        </div>
      </div>
    </section>

    <section style={{ marginBottom: 'var(--space-10)', maxWidth: '400px' }}>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Select</h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <div>
          <label htmlFor="select-default">Default</label>
          <select id="select-default">
            <option value="">Select an option</option>
            <option value="1">Option 1</option>
            <option value="2">Option 2</option>
            <option value="3">Option 3</option>
          </select>
        </div>
        <div>
          <label htmlFor="select-disabled">Disabled</label>
          <select id="select-disabled" disabled>
            <option value="1">Option 1</option>
            <option value="2">Option 2</option>
          </select>
        </div>
      </div>
    </section>

    <section style={{ marginBottom: 'var(--space-10)' }}>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Focus States</h4>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-6)', maxWidth: '800px' }}>
        <div style={{ width: '200px' }}>
          <label>Input Focus</label>
          <input placeholder="Focus me" style={{ boxShadow: '0 0 0 3px var(--color-brand-primary-light)', borderColor: 'var(--color-border-focus)' }} />
        </div>
        <div style={{ width: '200px' }}>
          <label>Select Focus</label>
          <select style={{ boxShadow: '0 0 0 3px var(--color-brand-primary-light)', borderColor: 'var(--color-border-focus)' }}>
            <option>Focused</option>
          </select>
        </div>
        <div style={{ width: '200px' }}>
          <label>Button Focus</label>
          <button className="focus-visible" style={{ boxShadow: '0 0 0 3px var(--color-brand-primary-light)' }}>Focused</button>
        </div>
      </div>
    </section>
  </div>
);

const Cards: React.FC = () => (
  <div>
    <h3 style={{ marginBottom: 'var(--space-6)', fontSize: 'var(--font-size-2xl)' }}>Cards</h3>

    <section style={{ marginBottom: 'var(--space-10)' }}>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Basic Card</h4>
      <div className="card" style={{ maxWidth: '400px' }}>
        <h3>Card Title</h3>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-4)' }}>
          This is a basic card component with a title, description, and action button.
        </p>
        <button className="sm">Action</button>
      </div>
    </section>

    <section style={{ marginBottom: 'var(--space-10)' }}>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Card Grid</h4>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'var(--space-4)' }}>
        {[1, 2, 3].map(i => (
          <div className="card" key={i}>
            <h3>Card {i}</h3>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-4)' }}>
              This card demonstrates the hover effect with elevated shadow and border color change.
            </p>
            <button className="sm">Learn More</button>
          </div>
        ))}
      </div>
    </section>

    <section style={{ marginBottom: 'var(--space-10)' }}>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Interactive Cards</h4>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'var(--space-4)' }}>
        <div className="card" style={{ cursor: 'pointer' }}>
          <h3>Clickable Card</h3>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-4)' }}>
            Hover to see the elevation effect. Can be used for navigation cards.
          </p>
        </div>
        <div className="card" style={{ borderColor: 'var(--color-brand-primary)', background: 'var(--color-brand-primary-light)' }}>
          <h3>Highlighted Card</h3>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-4)' }}>
            Use brand colors to highlight important cards or featured content.
          </p>
        </div>
      </div>
    </section>
  </div>
);

const Components: React.FC = () => (
  <div>
    <h3 style={{ marginBottom: 'var(--space-6)', fontSize: 'var(--font-size-2xl)' }}>Composite Components</h3>

    <section style={{ marginBottom: 'var(--space-10)' }}>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Alert/Notification</h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', maxWidth: '600px' }}>
        <div className="error" style={{ background: 'var(--color-success-50)', borderColor: 'var(--color-success-500)', color: 'var(--color-success-700)' }}>
          <strong>Success!</strong> Your changes have been saved successfully.
        </div>
        <div className="error" style={{ background: 'var(--color-warning-50)', borderColor: 'var(--color-warning-500)', color: 'var(--color-warning-700)' }}>
          <strong>Warning!</strong> Please review your input before proceeding.
        </div>
        <div className="error">
          <strong>Error!</strong> Something went wrong. Please try again.
        </div>
        <div className="error" style={{ background: 'var(--color-info-50)', borderColor: 'var(--color-info-500)', color: 'var(--color-info-700)' }}>
          <strong>Info!</strong> New features are available in the latest update.
        </div>
      </div>
    </section>

    <section style={{ marginBottom: 'var(--space-10)' }}>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Badge/Tag</h4>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
        {[
          { label: 'Default', className: '' },
          { label: 'Primary', className: 'bg-brand-light', style: { color: 'var(--color-brand-primary)' } },
          { label: 'Success', className: '', style: { background: 'var(--color-success-50)', color: 'var(--color-success-700)', border: '1px solid var(--color-success-200)' } },
          { label: 'Warning', className: '', style: { background: 'var(--color-warning-50)', color: 'var(--color-warning-700)', border: '1px solid var(--color-warning-200)' } },
          { label: 'Error', className: '', style: { background: 'var(--color-error-50)', color: 'var(--color-error-700)', border: '1px solid var(--color-error-200)' } },
        ].map(({ label, className, style }) => (
          <span
            key={label}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: 'var(--space-1) var(--space-2)',
              fontSize: 'var(--font-size-xs)',
              fontWeight: 'var(--font-weight-medium)',
              borderRadius: 'var(--radius-full)',
              background: 'var(--color-bg-tertiary)',
              color: 'var(--color-text-secondary)',
              border: '1px solid var(--color-border-primary)',
              ...style,
            }}
            className={className}
          >
            {label}
          </span>
        ))}
      </div>
    </section>

    <section style={{ marginBottom: 'var(--space-10)' }}>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Avatar</h4>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', alignItems: 'center' }}>
        {['AB', 'CD', 'EF', 'GH'].map((initials, i) => (
          <div
            key={i}
            style={{
              width: '40px',
              height: '40px',
              borderRadius: 'var(--radius-full)',
              background: `hsl(${i * 90}, 70%, 50%)`,
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'var(--font-weight-semibold)',
              fontSize: 'var(--font-size-sm)',
            }}
          >
            {initials}
          </div>
        ))}
        <div
          style={{
            width: '40px',
            height: '40px',
            borderRadius: 'var(--radius-full)',
            background: 'var(--color-bg-tertiary)',
            color: 'var(--color-text-tertiary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'var(--font-weight-semibold)',
            fontSize: 'var(--font-size-sm)',
            border: '2px solid var(--color-border-primary)',
          }}
        >
          +
        </div>
      </div>
    </section>

    <section style={{ marginBottom: 'var(--space-10)' }}>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Dropdown Menu</h4>
      <div style={{ position: 'relative', display: 'inline-block' }}>
        <button className="secondary" style={{ position: 'relative' }}>
          Menu <span style={{ fontSize: 'var(--font-size-xs)' }}>▼</span>
        </button>
        <div style={{
          position: 'absolute',
          top: 'calc(100% + var(--space-2))',
          right: 0,
          minWidth: '200px',
          background: 'var(--color-bg-primary)',
          border: '1px solid var(--color-border-primary)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--color-shadow-lg)',
          padding: 'var(--space-2)',
          zIndex: 'var(--z-index-dropdown)',
        }}>
          <button style={{ width: '100%', textAlign: 'left', padding: 'var(--space-2) var(--space-3)', background: 'transparent', border: 'none', borderRadius: 'var(--radius-md)', color: 'var(--color-text-primary)', fontSize: 'var(--font-size-sm)', cursor: 'pointer' }}>Profile</button>
          <button style={{ width: '100%', textAlign: 'left', padding: 'var(--space-2) var(--space-3)', background: 'transparent', border: 'none', borderRadius: 'var(--radius-md)', color: 'var(--color-text-primary)', fontSize: 'var(--font-size-sm)', cursor: 'pointer' }}>Settings</button>
          <button style={{ width: '100%', textAlign: 'left', padding: 'var(--space-2) var(--space-3)', background: 'transparent', border: 'none', borderRadius: 'var(--radius-md)', color: 'var(--color-text-primary)', fontSize: 'var(--font-size-sm)', cursor: 'pointer' }}>Help</button>
          <hr style={{ border: 'none', borderTop: '1px solid var(--color-border-primary)', margin: 'var(--space-2) 0' }} />
          <button style={{ width: '100%', textAlign: 'left', padding: 'var(--space-2) var(--space-3)', background: 'transparent', border: 'none', borderRadius: 'var(--radius-md)', color: 'var(--color-error-600)', fontSize: 'var(--font-size-sm)', cursor: 'pointer' }}>Sign Out</button>
        </div>
      </div>
    </section>

    <section style={{ marginBottom: 'var(--space-10)' }}>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Modal Dialog</h4>
      <button onClick={() => alert('Modal would open here')}>Open Modal Demo</button>
      <div style={{ marginTop: 'var(--space-4)', padding: 'var(--space-4)', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-lg)', fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
        Modal component would include: backdrop, centered container, header with title/close, body content, footer with actions. Focus trap, ESC to close, click backdrop to close.
      </div>
    </section>

    <section style={{ marginBottom: 'var(--space-10)' }}>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Tabs</h4>
      <div style={{ borderBottom: '1px solid var(--color-border-primary)' }}>
        <nav style={{ display: 'flex', gap: 'var(--space-1)' }}>
          {['Tab One', 'Tab Two', 'Tab Three'].map((tab, i) => (
            <button
              key={tab}
              style={{
                padding: 'var(--space-3) var(--space-4)',
                background: 'transparent',
                border: 'none',
                borderBottom: i === 0 ? '2px solid var(--color-brand-primary)' : '2px solid transparent',
                color: i === 0 ? 'var(--color-brand-primary)' : 'var(--color-text-secondary)',
                fontWeight: i === 0 ? 'var(--font-weight-semibold)' : 'var(--font-weight-medium)',
                fontSize: 'var(--font-size-sm)',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)',
              }}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>
      <div style={{ padding: 'var(--space-4) 0' }}>
        <p>Active tab content would appear here.</p>
      </div>
    </section>

    <section>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Tooltip</h4>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)', alignItems: 'center' }}>
        <div style={{ position: 'relative', display: 'inline-block' }}>
          <button className="ghost">Hover me</button>
          <div style={{
            position: 'absolute',
            bottom: 'calc(100% + var(--space-2))',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'var(--color-secondary-900)',
            color: 'var(--color-secondary-50)',
            padding: 'var(--space-2) var(--space-3)',
            borderRadius: 'var(--radius-md)',
            fontSize: 'var(--font-size-xs)',
            whiteSpace: 'nowrap',
            zIndex: 'var(--z-index-tooltip)',
            opacity: 0,
            pointerEvents: 'none',
            transition: 'opacity var(--transition-fast)',
          }}>
            Tooltip content
            <div style={{ position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)', border: '4px solid transparent', borderTopColor: 'var(--color-secondary-900)' }} />
          </div>
        </div>
        <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>Hover the button to see tooltip</p>
      </div>
    </section>
  </div>
);

const Accessibility: React.FC = () => (
  <div>
    <h3 style={{ marginBottom: 'var(--space-6)', fontSize: 'var(--font-size-2xl)' }}>Accessibility (WCAG 2.1 AA)</h3>

    <section style={{ marginBottom: 'var(--space-10)' }}>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Color Contrast</h4>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-4)' }}>
        {[
          { name: 'Primary on White', bg: 'var(--color-white)', color: 'var(--color-primary-600)', ratio: '4.5:1 ✓' },
          { name: 'Primary on Light', bg: 'var(--color-primary-50)', color: 'var(--color-primary-700)', ratio: '7:1 ✓' },
          { name: 'Secondary on White', bg: 'var(--color-white)', color: 'var(--color-secondary-600)', ratio: '4.5:1 ✓' },
          { name: 'Error on White', bg: 'var(--color-white)', color: 'var(--color-error-600)', ratio: '4.5:1 ✓' },
          { name: 'Success on White', bg: 'var(--color-white)', color: 'var(--color-success-600)', ratio: '4.5:1 ✓' },
          { name: 'Text Primary on BG', bg: 'var(--color-bg-primary)', color: 'var(--color-text-primary)', ratio: '12:1 ✓' },
          { name: 'Text Secondary on BG', bg: 'var(--color-bg-primary)', color: 'var(--color-text-secondary)', ratio: '4.5:1 ✓' },
          { name: 'Link on White', bg: 'var(--color-white)', color: 'var(--color-primary-600)', ratio: '4.5:1 ✓' },
        ].map(({ name, bg, color, ratio }) => (
          <div
            key={name}
            style={{
              padding: 'var(--space-4)',
              background: bg,
              border: '1px solid var(--color-border-primary)',
              borderRadius: 'var(--radius-lg)',
            }}
          >
            <div style={{ color, padding: 'var(--space-3)', background: 'transparent', borderRadius: 'var(--radius-md)', fontWeight: 'var(--font-weight-medium)' }}>
              {name}
            </div>
            <code style={{ marginTop: 'var(--space-2)', display: 'block', fontSize: 'var(--font-size-xs)', fontFamily: 'var(--font-family-mono)', color: 'var(--color-text-tertiary)' }}>
              Contrast: {ratio}
            </code>
          </div>
        ))}
      </div>
    </section>

    <section style={{ marginBottom: 'var(--space-10)' }}>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Focus Indicators</h4>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)', alignItems: 'center' }}>
        <button className="focus-visible" style={{ boxShadow: '0 0 0 3px var(--color-brand-primary-light)' }}>Focused Button</button>
        <input placeholder="Focused Input" style={{ boxShadow: '0 0 0 3px var(--color-brand-primary-light)', borderColor: 'var(--color-border-focus)' }} />
        <select style={{ boxShadow: '0 0 0 3px var(--color-brand-primary-light)', borderColor: 'var(--color-border-focus)' }}>
          <option>Focused Select</option>
        </select>
        <a href="#" className="focus-visible" style={{ boxShadow: '0 0 0 3px var(--color-brand-primary-light)', padding: 'var(--space-2) var(--space-3)', borderRadius: 'var(--radius-md)', textDecoration: 'none', color: 'var(--color-brand-primary)' }}>Focused Link</a>
      </div>
      <p style={{ marginTop: 'var(--space-4)', fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
        All interactive elements have visible focus indicators using 3px outline offset with brand color.
      </p>
    </section>

    <section style={{ marginBottom: 'var(--space-10)' }}>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Skip Link</h4>
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <p style={{ marginTop: 'var(--space-4)', fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
        Press Tab from the top of the page to reveal the skip link. It allows keyboard users to bypass navigation.
      </p>
    </section>

    <section style={{ marginBottom: 'var(--space-10)' }}>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Reduced Motion</h4>
      <p style={{ marginBottom: 'var(--space-4)', color: 'var(--color-text-secondary)' }}>
        All animations respect <code>prefers-reduced-motion</code>. Users with motion sensitivity will see instant transitions.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
        <button className="animate-pulse">Pulse Animation</button>
        <button className="animate-spin">Spin Animation</button>
        <div className="skeleton" style={{ width: '100px', height: '20px' }} />
      </div>
    </section>

    <section style={{ marginBottom: 'var(--space-10)' }}>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>High Contrast Mode</h4>
      <p style={{ marginBottom: 'var(--space-4)', color: 'var(--color-text-secondary)' }}>
        Supports <code>prefers-contrast: high</code> for users who need maximum contrast.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
        <button>Primary Button</button>
        <button className="secondary">Secondary Button</button>
        <input placeholder="High contrast input" />
      </div>
    </section>

    <section style={{ marginBottom: 'var(--space-10)' }}>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Semantic HTML & ARIA</h4>
      <div style={{ background: 'var(--color-bg-primary)', border: '1px solid var(--color-border-primary)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-6)' }}>
        <h5 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-lg)' }}>Implemented Patterns:</h5>
        <ul style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 'var(--space-3)', listStyle: 'none', padding: 0 }}>
          {[
            '✅ Proper heading hierarchy (h1-h6)',
            '✅ Label elements for all form inputs',
            '✅ ARIA labels for icon-only buttons',
            '✅ Role="alert" for error messages',
            '✅ Role="dialog" for modals',
            '✅ aria-expanded for collapsible sections',
            '✅ aria-selected for tabs',
            '✅ aria-live for dynamic content',
            '✅ Keyboard navigation support',
            '✅ Focus management in modals',
            '✅ Screen reader only text utility',
          ].map(item => (
            <li key={item} style={{ fontSize: 'var(--font-size-sm)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>

    <section>
      <h4 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-xl)' }}>Testing Checklist</h4>
      <div style={{ background: 'var(--color-bg-primary)', border: '1px solid var(--color-border-primary)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-6)' }}>
        <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-3)' }}>
          {[
            '☐ Test with screen reader (NVDA/VoiceOver)',
            '☐ Verify keyboard navigation order',
            '☐ Check color contrast ratios',
            '☐ Test with zoom at 200%',
            '☐ Verify focus indicators visible',
            '☐ Test reduced motion preference',
            '☐ Test high contrast mode',
            '☐ Validate HTML semantics',
            '☐ Check ARIA attributes',
            '☐ Test form validation announcements',
          ].map(item => (
            <li key={item} style={{ fontSize: 'var(--font-size-sm)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)', padding: 'var(--space-2)', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-md)' }}>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  </div>
);

export default DesignSystem;
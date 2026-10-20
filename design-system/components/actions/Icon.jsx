import React from 'react';
export function Icon({ name, size = 20, color = 'currentColor', style, label, ...rest }) {
  const url = 'url(https://unpkg.com/lucide-static@0.469.0/icons/' + name + '.svg)';
  return (
    <span role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} {...rest}
      style={{ display: 'inline-block', flex: 'none', width: size, height: size, background: color,
        WebkitMask: url + ' center/contain no-repeat', mask: url + ' center/contain no-repeat', ...style }} />
  );
}

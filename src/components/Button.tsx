import type { ButtonHTMLAttributes } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'destructive';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

const variantClassNames: Record<ButtonVariant, string> = {
  primary:
    'bg-foreground text-card hover:opacity-75 disabled:opacity-40 focus-visible:ring-foreground',
  secondary: 'bg-muted text-muted-foreground hover:bg-border focus-visible:ring-foreground',
  destructive:
    'text-destructive hover:bg-destructive hover:text-white focus-visible:ring-destructive',
};

export function Button({ variant = 'primary', className = '', ...props }: ButtonProps) {
  return (
    <button
      className={`cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-card ${variantClassNames[variant]} ${className}`}
      {...props}
    />
  );
}

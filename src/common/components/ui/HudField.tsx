import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';
import { cn } from '@/common/utils/cn';

export interface HudFieldProps {
  htmlFor?: string;
  label: string;
  meta?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function HudField({ htmlFor, label, meta, children, className }: HudFieldProps) {
  return (
    <div className={cn('space-y-1', className)}>
      <div className="flex items-center justify-between gap-2 font-mono-hud text-xs">
        {htmlFor ? (
          <label htmlFor={htmlFor} className="text-muted">
            {label}
          </label>
        ) : (
          <span className="text-muted">{label}</span>
        )}
        {meta && <span className="text-dim tnum">{meta}</span>}
      </div>
      {children}
    </div>
  );
}

export function HudInput({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn('hud-input', className)} {...props} />;
}

export function HudTextarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn('hud-input resize-y', className)} {...props} />;
}

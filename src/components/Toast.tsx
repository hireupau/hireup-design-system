import type { ReactNode } from 'react';
import { Toast as BaseToast } from '@base-ui/react/toast';
import { CheckIcon, InfoIcon, XIcon } from './icons';
import './Toast.base.css';

/** Toast types the styles understand. Pass as `type` to `toast.add()`. */
export type ToastType = 'info' | 'success' | 'error' | 'warning';

/** The round status mark at the start of a toast. Colour says the type; the icon says it again for people who can't tell the colours apart. */
export function ToastIcon({ type }: { type?: string }) {
  const icon = type === 'success' ? <CheckIcon /> : type === 'error' ? <XIcon /> : <InfoIcon />;
  return (
    <span className="ds-toast-icon" data-type={type ?? 'info'} aria-hidden="true">
      {icon}
    </span>
  );
}

function ToastList() {
  const { toasts } = BaseToast.useToastManager();
  return toasts.map((toast) => (
    <BaseToast.Root key={toast.id} toast={toast} className="ds-toast">
      <BaseToast.Content className="ds-toast-content">
        <ToastIcon type={toast.type} />
        <div className="ds-toast-text">
          <BaseToast.Title className="ds-toast-title" />
          <BaseToast.Description className="ds-toast-description" />
        </div>
        <BaseToast.Close className="ds-toast-close ds-focus-ring" aria-label="Dismiss">
          <XIcon />
        </BaseToast.Close>
      </BaseToast.Content>
    </BaseToast.Root>
  ));
}

/** Wrap the app once. Then call `useToast().add({ title, description, type })` anywhere inside. */
export function ToastProvider({ children, ...props }: BaseToast.Provider.Props & { children?: ReactNode }) {
  return (
    <BaseToast.Provider {...props}>
      {children}
      <BaseToast.Portal>
        <BaseToast.Viewport className="ds-toast-viewport">
          <ToastList />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  );
}

export const useToast = BaseToast.useToastManager;

// {{name}} components: the props each component takes, as documentation.
// The system ships them as static CSS (bundle.css, class prefix `{{prefix}}-`); these
// interfaces describe what a React (or any) implementation should accept.

type Icon = string; // a Lucide icon name, e.g. "download"

/** `.{{prefix}}-btn` + `--secondary | --outline | --ghost | --link | --destructive`, `--sm | --lg`, `--icon | --icon-sm`. */
export interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'link' | 'destructive';
  size?: 'sm' | 'default' | 'lg' | 'icon' | 'icon-sm';
  /** One leading 16px icon. */
  icon?: Icon;
  disabled?: boolean;
  /** Required when size is icon or icon-sm. */
  'aria-label'?: string;
  children?: React.ReactNode;
}

/** `.{{prefix}}-badge` + `--secondary | --outline | --status | --destructive | --accent`. */
export interface BadgeProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'status' | 'destructive' | 'accent';
  /** A 6px status dot before the label. */
  dot?: 'success' | 'neutral' | 'paused' | 'current';
  icon?: Icon;
  children: React.ReactNode;
}

/** `.{{prefix}}-field` > `.{{prefix}}-label`, `.{{prefix}}-input`, `.{{prefix}}-help`. */
export interface InputProps {
  label: string;
  value?: string;
  placeholder?: string;
  help?: string;
  /** Sets aria-invalid and `.{{prefix}}-field--invalid`; `help` should then say how to fix it. */
  invalid?: boolean;
  disabled?: boolean;
  /** Leading 16px icon, e.g. "search". */
  icon?: Icon;
  type?: 'text' | 'email' | 'search' | 'password' | 'url' | 'tel' | 'number';
}

/** `.{{prefix}}-textarea` inside a `.{{prefix}}-field`. */
export interface TextareaProps {
  label: string;
  value?: string;
  placeholder?: string;
  help?: string;
  invalid?: boolean;
  disabled?: boolean;
}

/** `.{{prefix}}-select` (native) or `.{{prefix}}-select-trigger` opening a DropdownMenu. */
export interface SelectProps {
  label: string;
  options: { value: string; label: string; disabled?: boolean }[];
  value?: string;
  placeholder?: string;
  help?: string;
  disabled?: boolean;
  /** native: a styled <select>; custom: a trigger button and a DropdownMenu. */
  mode?: 'native' | 'custom';
}

/** `.{{prefix}}-menu` > `.{{prefix}}-menu__label | __item | __separator`. */
export interface DropdownMenuProps {
  label?: string;
  items: (
    | { label: string; checked?: boolean; shortcut?: string; disabled?: boolean; onSelect?: () => void }
    | 'separator'
  )[];
}

/** `.{{prefix}}-check` > `.{{prefix}}-checkbox`. */
export interface CheckboxProps {
  label: string;
  checked?: boolean | 'mixed';
  disabled?: boolean;
}

/** `role="radiogroup"` of `.{{prefix}}-check` > `.{{prefix}}-radio`. */
export interface RadioGroupProps {
  label: string;
  name: string;
  options: { value: string; label: string; disabled?: boolean }[];
  value?: string;
}

/** `.{{prefix}}-check--switch` > `.{{prefix}}-switch`. */
export interface SwitchProps {
  label: string;
  checked?: boolean;
  disabled?: boolean;
}

/** `.{{prefix}}-tabs__list` of `.{{prefix}}-tab`, then `.{{prefix}}-tabs__panel`. */
export interface TabsProps {
  tabs: { id: string; label: string; disabled?: boolean; content: React.ReactNode }[];
  selected?: string;
}

/** `.{{prefix}}-card` > `__header`, `__body`, `__footer`. */
export interface CardProps {
  title: string;
  description?: string;
  badge?: BadgeProps;
  /** Key/value rows rendered as `.{{prefix}}-pair`. */
  details?: { label: string; value: string }[];
  /** Small buttons, secondary first. */
  actions?: ButtonProps[];
  children?: React.ReactNode;
}

/** `.{{prefix}}-alert` (+ `--destructive`). */
export interface AlertProps {
  variant?: 'info' | 'destructive';
  title: string;
  description?: string;
}

/** `.{{prefix}}-scrim` > `.{{prefix}}-dialog`. */
export interface DialogProps {
  open: boolean;
  title: string;
  description?: string;
  children?: React.ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

/** `.{{prefix}}-toast` (+ `--destructive`). */
export interface ToastProps {
  variant?: 'success' | 'destructive';
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
  onDismiss?: () => void;
}

/** `.{{prefix}}-tooltip`, above its trigger. */
export interface TooltipProps {
  content: string;
  children: React.ReactElement;
}

/** `.{{prefix}}-popover`. */
export interface PopoverProps {
  title: string;
  description?: string;
  children?: React.ReactNode;
}

/** `.{{prefix}}-table-wrap` > `table.{{prefix}}-table`. */
export interface TableProps<Row> {
  columns: { key: keyof Row; header: string; width?: number }[];
  rows: Row[];
  /** Ghost icon buttons in the last column. */
  rowActions?: { icon: Icon; label: string; onClick: (row: Row) => void }[];
}

/** `.{{prefix}}-avatar` (+ `--sm | --lg | --xs`), or `.{{prefix}}-avatar-stack`. */
export interface AvatarProps {
  /** Two uppercase letters. */
  initials: string;
  src?: string;
  alt?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

/** `.{{prefix}}-meter` > `.{{prefix}}-meter__label`, `.{{prefix}}-progress`. */
export interface ProgressProps {
  label: string;
  /** 0–100. */
  value: number;
}

/** `.{{prefix}}-meter` > `.{{prefix}}-meter__label`, `input.{{prefix}}-slider`. */
export interface SliderProps {
  label: string;
  min: number;
  max: number;
  value: number;
  step?: number;
  /** Shown in the readout, e.g. v => `£${v}k`. */
  format?: (value: number) => string;
}

/** `.{{prefix}}-shell` > `nav.{{prefix}}-sidebar`, `main.{{prefix}}-pane`. */
export interface AppShellProps {
  nav: { label: string; icon: Icon; href: string; current?: boolean }[];
  navLabel?: string;
  user: { name: string; role?: string; initials: string };
  children: React.ReactNode;
}

/**
 * Bookbinding UI — React Native component library ported from the Claude Design system
 * (design-system/ in this repo). Import everything from "@/ui".
 */
export * from './theme';
export { useBookbindingFonts, fontAssets } from './fonts';
export { useBreakpoint, useResponsive, type BreakpointInfo } from './hooks/useBreakpoint';

// Layout
export { Screen, type ScreenProps } from './components/layout/Screen';

// Feedback
export { Spinner, type SpinnerProps, type SpinnerSize, type SpinnerTone } from './components/feedback/Spinner';

// Typography
export { Text, type TextProps } from './components/typography/Text';

// Actions
export { Button, type ButtonProps, type ButtonSize, type ButtonVariant } from './components/actions/Button';
export { Icon, resolveIcon, type IconName, type IconProps } from './components/actions/Icon';
export { IconButton, type IconButtonProps, type IconButtonSize, type IconButtonVariant } from './components/actions/IconButton';

// Display
export { Avatar, initialsOf, toneOf, type AvatarProps } from './components/display/Avatar';
export { Badge, type BadgeProps, type BadgeTone } from './components/display/Badge';
export { BookCover, coverUrl, type BookCoverProps, type CoverSize, type CoverTone } from './components/display/BookCover';
export { Card, cardForeground, type CardProps, type CardVariant } from './components/display/Card';
export { Grain, type GrainProps } from './components/display/Grain';
export { ProgressBar, type ProgressBarProps } from './components/display/ProgressBar';
export { Tag, type TagProps } from './components/display/Tag';
export { VerifiedMark, type VerifiedMarkProps } from './components/display/VerifiedMark';

// Forms
export { Checkbox, type CheckboxProps } from './components/forms/Checkbox';
export { Input, type InputProps } from './components/forms/Input';
export { Radio, type RadioOption, type RadioProps } from './components/forms/Radio';
export { Select, type SelectOption, type SelectProps } from './components/forms/Select';
export { Switch, type SwitchProps } from './components/forms/Switch';

// Game
export { AnswerOption, type AnswerOptionProps, type AnswerState } from './components/game/AnswerOption';
export { LeaderboardRow, formatPoints, type LeaderboardRowProps } from './components/game/LeaderboardRow';

// Navigation
export { Table, type TableColumn, type TableProps, type TableRowData } from './components/navigation/Table';
export { Tabs, type TabItem, type TabsProps } from './components/navigation/Tabs';

// Overlays
export { Dialog, type DialogProps } from './components/overlays/Dialog';
export { Toast, type ToastProps, type ToastTone } from './components/overlays/Toast';
export { Tooltip, type TooltipProps } from './components/overlays/Tooltip';

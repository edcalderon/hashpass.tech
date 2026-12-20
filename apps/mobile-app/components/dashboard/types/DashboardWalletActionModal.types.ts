export type DashboardWalletAction = "send" | "receive" | "swap" | "top-up";

export interface DashboardWalletActionModalProps {
  action: DashboardWalletAction;
  onClose: () => void;
}

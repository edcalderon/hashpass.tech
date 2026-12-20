import type { EnrollmentTransport, WalletEnrollment } from "@hashpass/wallet";

export type { WalletEnrollment };

/** Public chain metadata used for the read-only dashboard balance estimate. */
export type PublicWalletBalanceSource = Pick<
  WalletEnrollment,
  "state" | "network" | "wallet"
>;

export interface WalletEnrollmentClient extends EnrollmentTransport {
  loadPublicBalanceSource(): Promise<PublicWalletBalanceSource>;
}

export type WalletBalanceSourceState =
  | { status: "loading" }
  | { status: "error"; reason: "unavailable" | "not_enrolled" }
  | { status: "ready"; source: PublicWalletBalanceSource };

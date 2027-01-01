import { garisIkon } from "./ikon-peta";

const garis = { ...garisIkon, className: "size-5 shrink-0" } as const;

/** Pesawat kertas yang menghadap kanan atas, di kotak 24 x 24. */
/** Penunjuk tetikus; ujungnya di titik nol. */
export const JALUR_KURSOR = "M0 0v14.5l3.6-3.3 2.5 5.6 2.7-1.2-2.5-5.5h4.9Z";

export const JALUR_PESAWAT = "M21 3 3 10l7 4 4 7zM21 3 10 14";

export const IkonCetak = () => (
  <svg {...garis}>
    <path d="M7 8V3h10v5M7 17H4V8h16v9h-3M7 13h10v8H7z" />
  </svg>
);

export const IkonPanah = () => (
  <svg {...garis} className="panah-maju size-5 shrink-0">
    <path d="M4 12h15m-6-6 6 6-6 6" />
  </svg>
);

export const IkonPanahKiri = () => (
  <svg {...garis}>
    <path d="M20 12H5m6-6-6 6 6 6" />
  </svg>
);

export const IkonWa = () => (
  <svg {...garis}>
    <path d="M3.5 20.5l1.3-4.3a8.5 8.5 0 1 1 3.1 3.1z" />
    <path d="M9 8.2c-.3 3.8 3 7.1 6.8 6.8l.4-1.9-2.2-.9-.9 1c-1.2-.5-1.9-1.2-2.4-2.4l1-.9-.9-2.2z" />
  </svg>
);

/** Saat tombolnya ditekan, pesawat kertas terbang sebentar menggantikan ikon WA. */
export const IkonKirimWa = () => (
  <span className="relative shrink-0">
    <svg {...garis} className="pesawat absolute inset-0 size-5">
      <path d={JALUR_PESAWAT} />
    </svg>
    <IkonWa />
  </span>
);

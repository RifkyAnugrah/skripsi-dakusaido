"use client";

import { useEffect } from "react";
import { mulaiSinkron } from "@/lib/sinkron";

/** Dipasang di semua halaman karena tugas juga bisa dicentang dari luar Peta. */
export function Sinkronisasi() {
  useEffect(() => mulaiSinkron(), []);
  return null;
}

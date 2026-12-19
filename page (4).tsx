"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ProductForm } from "@/components/admin/ProductForm";

function Inner() {
  const id = useSearchParams().get("id") || undefined;
  return <ProductForm key={id ?? "new"} id={id} />;
}

export default function EditProductPage() {
  return (
    <Suspense>
      <Inner />
    </Suspense>
  );
}

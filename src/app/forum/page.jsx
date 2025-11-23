"use client"

import { Suspense } from "react";
import Forum from "../../../components/forum/index";

function ForumContent() {
  return <Forum />;
}

export default function ForumPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Chargement...</div>}>
      <ForumContent />
    </Suspense>
  );
}

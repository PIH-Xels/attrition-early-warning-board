"use client";
import { useStore } from "@/components/Store";
import PeopleTable from "@/components/PeopleTable";
import { Card, Empty, Skel } from "@/components/ui";

export default function People() {
  const { snap, view, visible, error } = useStore();
  if (error) return <Card><Empty text="We could not load the data" sub={error} /></Card>;
  if (!snap || !view) return <div className="space-y-3"><Skel h={64} />{[...Array(6)].map((_, i) => <Skel key={i} h={56} />)}</div>;
  return <PeopleTable people={visible} link={view.role !== "location"} showScore={view.role !== "location"} />;
}

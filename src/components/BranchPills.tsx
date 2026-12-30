import { families } from "../data";

export function BranchPills({
  branchIds,
  hideWhenEmpty = false,
}: {
  branchIds: string[];
  hideWhenEmpty?: boolean;
}) {
  const pills = branchIds.flatMap((branch) => {
    const family = families.find((item) => item.id === branch);
    return family ? [family] : [];
  });
  if (hideWhenEmpty && pills.length === 0) return null;

  return (
    <div className="story-branches">
      {pills.map((family) => (
        <span key={family.id} className="story-branch" style={{ borderColor: family.color }}>
          {family.label}
        </span>
      ))}
    </div>
  );
}

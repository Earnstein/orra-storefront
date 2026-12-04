import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { type CookieRow, cookieRows } from "@/content/cookies";

const kindLabel: Record<CookieRow["kind"], string> = {
  cookie: "Cookie",
  local: "Local storage",
  session: "Session storage",
};

/** The cookies page's list: a table from md, one block per entry on phones. */
export function CookieTable() {
  return (
    <section aria-labelledby="cookie-list" className="flex flex-col gap-4">
      <h2 id="cookie-list" className="text-title">
        What the site stores
      </h2>
      <Table className="max-md:hidden">
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Set by</TableHead>
            <TableHead>Purpose</TableHead>
            <TableHead>How long</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {cookieRows.map((row) => (
            <TableRow key={row.name}>
              <TableCell className="align-top font-mono">{row.name}</TableCell>
              <TableCell className="align-top whitespace-nowrap">{kindLabel[row.kind]}</TableCell>
              <TableCell className="align-top">{row.setBy}</TableCell>
              <TableCell className="align-top whitespace-normal">{row.purpose}</TableCell>
              <TableCell className="align-top whitespace-normal">{row.lasts}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <ul className="flex flex-col md:hidden">
        {cookieRows.map((row) => (
          <li key={row.name} className="flex flex-col gap-2 border-t py-4">
            <p className="font-mono text-caption break-all">{row.name}</p>
            <p className="text-caption text-muted-foreground">
              {kindLabel[row.kind]} · set by {row.setBy}
            </p>
            <p>{row.purpose}</p>
            <p className="text-caption text-muted-foreground">{row.lasts}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

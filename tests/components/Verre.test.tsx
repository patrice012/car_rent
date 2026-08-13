import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Verre from "@/components/ui/Verre";

describe("Verre", () => {
  it("rend un div par défaut", () => {
    render(<Verre>contenu</Verre>);
    expect(screen.getByText("contenu").tagName).toBe("DIV");
  });

  it("prend la balise demandée", () => {
    render(<Verre as="a" href="https://exemple.tg">lien</Verre>);
    expect(screen.getByText("lien").tagName).toBe("A");
  });

  it("transmet les attributs supplémentaires", () => {
    render(<Verre as="button" aria-label="Ouvrir le guide">?</Verre>);
    expect(screen.getByLabelText("Ouvrir le guide")).toBeInTheDocument();
  });
});

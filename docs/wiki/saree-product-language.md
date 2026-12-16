# Saree product language and content model

## 2026-12-04 — Proposed vocabulary

Domain and content-model reviews recommended keeping cultural facts separate from catalog presentation. This is a proposal for the Apon prototype, not an implemented schema; see the [research brief](../shantipur-saree-concept-research.md) and [design document](../superpowers/specs/2026-12-04-maker-centered-storefront-design.md).

- **Place:** Shantipur, Nadia, West Bengal.
- **Tradition:** Santipuri, the place-linked weaving tradition.
- **GI product:** Santipore Saree; reserve the GI label for verified goods meeting the registered origin/specification.
- **Variety/type:** a named sari variety, such as Dure or Nilambari.
- **Border motif:** a named edge design, such as Bhomra, Benki, Chandmala, or Anshpar.
- **Design arrangement:** a configuration such as Ganga-Jamuna; do not force it into the single-motif category.
- **Merchandising group:** Everyday or Festive; the user selected these storefront labels on 2026-12-04. They are not established historical use occasions.
- **Product concept:** generated illustrative imagery with researched cues, not evidence of an actual woven item or maker.
- **Stock item:** a real, verified item available for sale, with confirmed inventory and provenance where claimed.
- **Sourced note:** keep a source’s gloss distinct from a proven etymology; attribute historical claims and leave undocumented origins unknown.

## Proposed content fields

The review suggested one flat concept record per item, with `tradition`, `name`, `nameKind`, optional `motif`, `merchandisingGroup`, `supportedVisualFacts`, `visualInterpretation`, `etymologyHistory`, concise `story`, claim-linked `sources`, `imagePrompt`, later-reviewed `altText`, and separate `prototypeState` / `availabilityState`.

The distinction between editorial copy and sourced claims matters: a generated visual interpretation should not be described as a historical reconstruction. Alt text should describe the finished image, not repeat the item's history.

## Wording decision recorded on 2026-12-04

The user selected **Everyday** as the public label instead of “Everyday folk,” avoiding an implication that the group is a formal historical weave class.

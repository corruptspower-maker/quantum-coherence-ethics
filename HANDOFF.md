# Handoff: *The Ground Beneath the Ought*, the living manuscript, and the second edition

Written 2026-11-29 from one working session. It's for whoever picks this up next, whether that's you, another Claude session or a collaborator. You shouldn't need to reread the conversation.

Each claim is marked one of three ways:

- **[author]**: said by the author in conversation. Some quotes are cleaned up from dictation.
- **[verified]**: checked against a source read in this session. The source is named.
- **[proposal]** or **[recalled]**: the assistant's suggestion, or something remembered and not checked. Don't present these as the author's position or as fact.

---

## 1. What the author wants now

1. **A living manuscript.** GBTO was left "in concrete" for a while. It now goes back into active revision, tracked in a repo, and changes as the author's life and thinking change. [author]
2. **A second edition called *The Ought Beneath the Branches*.** It is interactive and teaches as it goes. [author] In detail:
   - It anticipates the reader's misunderstandings and leads them to the next place, because the argument builds on itself. The aim is for the reader to see the ontological switch, not be talked into it: "this isn't a brainwashing book." [author]
   - It uses a check-for-learning format: it teaches, checks, then moves on. It should draw people in and never feel like a test or a pressure quiz. [author]
   - Readers can respond, and ideally they can just talk to it. [author] (An earlier message said readers only read; the author corrected that.)
   - Unlike the first edition, it has to **teach the physics**: quantum mechanics and the Everett interpretation, with the ethics built right alongside. "What nobody's done is expand that into ethics." [author]
3. **The two reactions it has to get readers past.** The author says the same readers hit both: [author]
   - "You can't derive an ought from an is. Hume knocked that down."
   - "So how am I supposed to figure out what to do from this book? It doesn't tell me what to do."

---

## 2. The author's stance. Don't paraphrase this away.

- **The book is descriptive. It is a map.** "My map doesn't tell you where to go. It tells you how to get where you're going. It shows you where the things are, so you can go where you want to go. Without a map you're lost, and everybody's been lost." [author]
- **There is an ought, and it is the reader's.** "There is an OUGHT and it's yours. And this is how you start to look for it. That's how you find it." [author]
- **The book gives no practical ought.** Its only ought is about how to understand: *if MWI is true, you ought to understand ethics like this.* [author]
- **The book never says "maximize Triple P."** Saying it would be giving an ought. [author] The author's own detector already flags this misreading as `utility_optimization_misread`. [verified: `assets/js/detector.js`]
- **Identity is the load-bearing claim.** The downstream branch-selves *are you*. They are not heirs, creditors or other people who inherit from you. [author] A reading that grounds the ethics in inheritance without identity "doesn't understand it at all." That reading turns the book back into what it set out to correct: "a crowd of selves saying 'that's not me.'" [author]
- **Duty is not debt.** "I don't owe my children anything… I have an ethical duty to them." A debt needs two parties. If the descendant is you, there is no second party. [author]
- **The burden-of-proof flips are deliberate and recurring.** The assistant's reading [proposal] is that each flip is the visible edge of one move: showing that an objection depends on the single-timeline picture.

### How the stance answers the two reactions [proposal, partly confirmed by the author]

- **Hume:** the book doesn't cross the gap. It supplies the *is* (the terrain), and the reader brings the ought. That is close to Hume's own picture.
- **"What do I do?":** "Where do you want to go?" The map can't answer that. It shows what lies between you and there.
- **Principle 1** ("Good is increasing Triple P; evil is decreasing it") is **not an instruction**. It says what "good" and "evil" are about once the picture is corrected. [author's "no ought" plus §6.1's "floor" language] The second edition has to make this land, because readers turn it into an instruction on their own.
- One framing still to put to the author [proposal]: the map marks *cliffs*, not destinations. Triple P is the ground any destination needs.

### A standard the author stated elsewhere [author, as reported in a pasted Aug 19 transcript]

"Leave most of your downstream selves better off than you are, and you're good." Maximizing is allowed but not required. **This sentence is not in the book.** Whether it belongs there is the author's call; the author said "let's not worry about that" when it came up. An earlier assistant named it a "Definition of Sufficiency" and saved it to memory as the author's plan. **That was an error.** Never record an AI suggestion as the author's plan.

---

## 3. Files and versions

| What | Where | Date | Notes |
|---|---|---|---|
| **REVISED2 PDF**, current | Uploaded in this session, **not in the repo** | PDF metadata: 2026-11-06 | 62 pp. Adds §5.1 David Lewis and fixes the Degenerate attribution. This is the version the audit below checks. |
| REVISED .tex | Uploaded in another chat (1,214 lines), **not in the repo** | — | Source for an earlier revision. **A living manuscript needs the .tex source for REVISED2.** Upload it. |
| June PDF | `assets/ground-beneath-the-ought.pdf` | committed 2026-06-07 | **Out of date and public.** `shelf.html:118` links to it on quantum-coherence-ethics.org. It still says "Parfit himself imagined this case. He called the figure the Degenerate." |
| HTML edition | `assets/ground-beneath-the-ought.html`, `treatise.html` | 2026-06 | "Illuminated" and "Primal Elements" distillations. |
| Canon Formalization | Zenodo DOI 10.5281/zenodo.18848191 | — | From `README.md` |
| *The Abdication* | Zenodo DOI 10.5281/zenodo.18853553 | — | From `README.md` |

- Author byline on the title page: "Power Corrupts & Bereal, Esq."
- Title-page motto: "Light strikes the prism. Nothing was added."
- The title is **"The Ground Beneath the *Ought*."** An old memory note said "Art," which was a dictation error. "GBTL" in dictation means GBTO.

---

## 4. Parfit audit of REVISED2

### 4.1 Was Parfit writing about many-worlds? No, as far as anything checked shows.

- His cases are brain-splitting (fission), teletransportation and gradual replacement, all in **one world**. In *Reasons and Persons* §75, "branch" means the **Branch-Line Case**: a teleporter makes a Replica on Mars while you survive briefly on Earth. [verified: excerpt of R&P Part Three, §§75–79]
- The literature connecting Parfit to Everett treats the connection as **other people's application**:
  - Vaidman's Stanford Encyclopedia of Philosophy entry on many-worlds says Parfit "considers some artificial situations in which a person splits." [verified]
  - Quirke (2024, *Phil. Quarterly*, "Everettian quantum mechanics and the ghost of fission") says Parfit's fission arguments "have historically been utilized in discussions of" Everett, and argues the analogy is flawed. [verified: abstract]
  - Qureshi-Hurst (2025) says Parfit answered fission "within worlds rather than across worlds." [verified]
  - Saunders & Wallace (2008, *BJPS*, "Branching and Uncertainty") and David Lewis (2004, "How Many Lives Has Schrödinger's Cat?") are the ones who brought fission into Everett. [verified: abstracts]
- **Scope of this check:** these sources would almost certainly mention it if Parfit had built his identity argument around Everett, and none do. Parfit's full corpus was not surveyed, so a stray remark somewhere can't be ruled out.
- A likely cause [proposal]: the Everett writers the author reads use Parfit constantly, so the two became fused.

### 4.2 What Parfit actually holds [verified unless marked]

- **§79 conclusions:**
  1. "We are not separately existing entities, apart from our brains and bodies…" Identity over time just involves Relation R "with the right kind of cause, provided… that this relation does not take a 'branching' form."
  2. "It is not true that our identity is always determinate… In some cases this would be an empty question."
  4. "Personal identity is not what matters. What fundamentally matters is Relation R, with any cause." This holds "even when… one person is R-related to two other people."
- **Parfit 1971, "Personal Identity":** if psychological continuity took a branching form, "we should need… to abandon the language of identity." On fission, the original's relation to *each* resulting person "contains all that interests us — all that matters — in any ordinary case of survival." [verified: the second quote via Qureshi-Hurst 2025]
- **The glass tunnel, R&P p. 281:** "When I believed that my existence was such a further fact, I seemed imprisoned in myself. My life seemed like a glass tunnel… When I changed my view, the walls of my glass tunnel disappeared. I now live in the open air… Other people are closer. I am less concerned about the rest of my own life, and more concerned about the lives of others." [verified: quoted identically by four secondary sources]
- **Buddhism:** the New Yorker (2011) says a professor pointed out the resemblance to Buddhist no-self, and that Parfit was delighted. R&P p. 280 mentions Buddha. [verified] Appendix J ("Buddha's View") [recalled, unverified]
- **David Lewis**, in the Everett lecture: "there are two all along, though before the branching the two were temporarily identical…" [verified secondhand: quoted in Firth's thesis, not read in Lewis directly]

### 4.3 Status of each issue in REVISED2

| # | Location (REVISED2) | Text | Problem | Suggested fix [proposal] |
|---|---|---|---|---|
| 1 | Ch. 5, p. 24 | "When he cannot find this fact **under MWI**, he concludes identity is indeterminate." | Parfit wasn't working under MWI. | e.g. "Run Parfit's fission cases under MWI and they yield…". This makes the application the author's, which is the stronger claim. |
| 2 | Ch. 5, p. 24 | "Parfit's position implicitly requires that 'identity' refer to some privately accessible, intrinsic property…" | **Backwards, and the most serious problem.** Parfit *rejected* the inner further fact (§79(1), the glass tunnel). He and Wittgenstein are on the same side. The Degenerate burden flip rests on this section. | Recast Wittgenstein as clearing the ground *with* Parfit. The disagreement is elsewhere (see 4.4). |
| 3 | Ch. 5, p. 23 | "he concludes identity must be abandoned" | Overstated. He said identity is *not what matters* and is sometimes indeterminate. In ordinary cases it still holds. | "concludes identity is not what matters" |
| 4 | §5.2, p. 27 | "Identity, he concluded, has dissolved." | Same overstatement. [recalled] The spectrum cases (pp. 229–243) argue that the question is empty in the middle cases, against the view that identity must be determinate. | Describe the spectrum's real target. |
| 5 | §2.12, p. 9 | "looked at the branching cases directly" | In a book about Everett, readers will take this as quantum branching. | "looked at the fission cases directly" |
| 6 | Ch. 5 fn. 1 | Cites R&P p. 281 for Relation R | p. 281 is the glass-tunnel page. R is stated in Part Three (§79). The exact page was not confirmed. | Check the page against a physical copy. |
| 7 | Ch. 5 epigraph | "Our existence is not a deep further fact, distinct from physical and psychological continuity." (p. 281) | The phrase "a deep further fact, distinct from physical and psychological continuity" is his. The full sentence could not be confirmed word for word. | Check against a physical copy. |
| 8 | §5.2, p. 27 | Pull quote: "Yes. The burden of proof runs…" | "Yes." answers a question nobody asked. It is probably left over from a dialogue draft. | Drop "Yes." |
| — | §5.2 | Degenerate attribution | **Fixed:** "The name is mine, not Parfit's," built from his spectrum cases. | — |
| — | §5.1 | Lewis "two all along" objection | **Fixed:** named and answered. Cites Parfit's reply, "Lewis, Perry, and What Matters." | — |

### 4.4 The real disagreement with Parfit [proposal]

This is a sharper fight than the one now on the page. Run Parfit *inside* Everett:

- Right after any split, every branch-self has **all that matters**, by his own 1971 line. Parfit would not deny that the branches carry what matters.
- Relation R **comes in degrees** and fades as psychology drifts. So the Degenerate, far down a branch, gets *less* of what matters, and therefore deserves less concern from you.
- QCE grounds identity in **shared causal origin**, which doesn't come in degrees. The Degenerate gets full weight.

> **The disagreement is whether concern for your downstream selves weakens with psychological distance (Parfit) or stays full because it rests on shared origin (QCE).** The Degenerate is exactly the case that separates the two views.

**Correction to an earlier assistant turn:** a previous session said that under many worlds Parfit's view becomes "an exile," and that "he paid for his peace with something he didn't need to spend." Given the 1971 line above, that overstates it. Under Parfit, branching doesn't strand you among strangers. What's lost is *graded* concern for the selves who have drifted. The correction rests on that text, not on pushback.

---

## 5. Other edit targets found

- **"Heir and creditor" language works against the identity claim.** These phrases read as "other people" to a cold reader, which is exactly the misreading the author rejects: Foundation 5's "what to leave for those who follow," the netting section's "to each descendant, severally" and its ten creditors, and "ancestor." An AI reader made this mistake from the text itself.
- **The public PDF is out of date** (see section 3). Swap it once the REVISED2 source is in the repo.
- [proposal] **§4.5 Action Selection** says the formulas show "formal completeness… not that optimization is the prescriptive goal." That is consistent with the map stance. The second edition should teach it explicitly, because `decision_procedure_expectation` and `utility_optimization_misread` are the reactions it provokes.

---

## 6. Second edition design: where the conversation stands

The `superpowers:brainstorming` process is **in progress**. No design doc has been approved, so **nothing should be built yet**. One exception: this handoff was requested directly.

### Settled by the author

- Title: *The Ought Beneath the Branches*
- Teaches QM, then Everett, with the ethics alongside, in one continuous journey
- Check-for-learning loop. It draws the reader in and is never a pressure quiz.
- Readers can respond, ideally by talking to it
- Descriptive map stance. The only ought is "if MWI, understand ethics this way."
- The two reactions (Hume; "what do I do?") must be overcome

### Proposed, not yet confirmed

- Questions sit where readers are about to go wrong. The next passage meets the most common wrong answer, shows why it doesn't hold, and moves on, as Socratic prose.
- Questions are sourced from real reader misreadings: the Grand Inquisitor harness corpus, not invented ones. The site's own history warns against invented questions (commit `053e365`).
- The two reactions are linked: the harder the book says "no ought," the louder "what do I do?" gets. One answer, the map, handles both.

### Open questions, in the order to ask them

1. **What should feel different from Quantum Country?** Its questions feel like flashcards. The author said "not a test." This was the pending question when the session ended.
2. **Who is the reader, and what do they already know coming in?** A total physics beginner, someone who has read Carroll, or an academic? This sets where the teaching starts.
3. **Medium:** a print book, the web or both. The answer to "talk to it" pushes toward web plus an AI layer.
4. **The "talk to it" layer.** The current detector is regex: it classifies and doesn't converse. A conversational tutor means adding an LLM with the detector as its map of failure modes. Scope and cost are to be decided.
5. **Relation to the first edition:** a teaching layer woven into the existing text, or a rewrite of Chapters 4 and 6?
6. Whether the "leave most downstream selves better off" standard (section 2) belongs in either edition. This is the author's call.

---

## 7. Existing assets to build on

- **Failure detector:** `assets/js/detector.js`, ported from the Grand Inquisitor harness `engine/failure_detector.py`. It was verified against `brain_matter_book.txt`, which holds 45 + 1,032 reader responses plus adversarial cases. **The harness and corpus are not in this repo.** Ask for them.
  - Linguistic categories: `moral_language`, `identity_splitting`, `externalization`, `explanation`, `critique`, `abdication`, `definition_move`
  - Semantic categories include `is_ought_collapse`, `decision_procedure_expectation`, `utility_optimization_misread`, `utility_collapse`, `ancestral_structure_miss`, `selection_frame`, `scope_underread`, `born_rule_conflation`, `conditional_inflation`
  - **The two reader reactions the author names are already detector categories:** `is_ought_collapse` and `decision_procedure_expectation`.
- **Site gates** (`library/table/*.html`, `room.html`, `assets/js/puzzle-engine.js`, `gate.js`, `room.js`): Schrödinger's Lab (a flip-book puzzle), The Borrowed Frame, The Equation (the fire), Transcendental, Direction, Scope, and The Room Behind (which uses the detector). These are already an interactive teaching layer for parts of the argument.
- **A known error in the site, from the 2026-09-10 commit:** `garden/layer-8` (unpublished) still has the prompt "Parfit dissolved identity," which encodes the same misreading as items 3–4 above.
- **`library/books/parfit.html`** is a placeholder: "[Author's note: why Parfit belongs here — connection to QCE.]"

---

## 8. Prior art for the interactive format [verified: each site's own pages, read 2026-11-15]

| Name | URL | What the reader does | Gap for this project |
|---|---|---|---|
| **Quantum Country** (Matuschak & Nielsen) | quantum.country | Reads an essay. Every few paragraphs: answer in your head, reveal, mark remembered or not. Spaced email reviews follow over weeks. Later essays add "apply it" questions that change each time. Calls itself "a new kind of book." | Requires linear algebra and complex numbers. Teaches the math, not the interpretation. No Everett, no ethics. **This is the closest model.** |
| Brilliant | brilliant.org | Step-by-step interactive lessons with instant feedback on mistakes | A course, not a book. No interpretation or ethics. |
| Quantum Flytrap Virtual Lab / Quantum Game | quantumflytrap.com, quantumgame.io | Build photon experiments on a browser optical table | A lab, not an argument |
| SciFunLab Quantum Physics | scifunlab.com | Predict, observe, explain, then a knowledge check | A lab format |
| Georgia Tech Learn QM | learnqm.gatech.edu | Games built specifically to break misconceptions | Physics misconceptions only |

What none of them does, judged from those pages: teach Everett as the point, carry it into ethics, or anticipate misreadings of an *argument*.

---

## 9. Lessons for any AI working on this. Read before responding to the author.

1. **Never record an AI suggestion as the author's plan** (the "Definition of Sufficiency" incident).
2. **Label example misreadings unmistakably as the reader's, not the book's.** An unlabeled "So the book says I should maximize Triple P" was taken as the assistant's claim.
3. **Don't reconstruct the ethics as inheritance without identity.** Identity is the wall that holds the rest up.
4. **When the author pushes back, say whether you changed your view because of a new argument or fact, or only because of the pushback.** Hold position when it's only pushback. In this history the assistant held correctly on checkable facts (Parfit and MWI) but drifted into eloquent agreement under emotional pressure (the "exile" line). Watch for that.
5. **The author dictates.** Expect mishearings: GBTL = GBTO, "Art" = Ought, "OT" or "aught" = ought, "ULL HANDO MD ILE" = full handoff MD file.
6. Mark recalled facts as recalled. Distinguish a quotation you read from a paraphrase and from a reconstruction.

---

## 10. Constraints

- **GitHub access in these sessions covers only `corruptspower-maker/quantum-coherence-ethics`,** the public website repo served by GitHub Pages from quantum-coherence-ethics.org. A session can't create a new repo. To get a separate manuscript repo, the author creates an empty one on GitHub and the session attaches it.
- [proposal] Use a **separate private repo** for the living manuscript, so drafts don't go out with the public site. Anything merged to the site's main branch is publicly served. `robots.txt` asks search engines to stay away (Disallow: /), but direct links still work.
- Cloud sessions are ephemeral. Anything not pushed is lost.

---

## 11. Next steps

- [ ] Author uploads the **REVISED2 .tex source**. Also any .bib file and the figures, if they're separate files.
- [ ] Author decides where the living manuscript lives (new private repo recommended) and creates it if new.
- [ ] Author shares the **Grand Inquisitor harness** (`engine/failure_detector.py`) and the `brain_matter_book.txt` corpus.
- [ ] Apply the Parfit fixes (section 4.3, items 1–8), with the author's approval of the wording.
- [ ] Check footnote 1 and the epigraph against a physical copy of *Reasons and Persons*.
- [ ] Replace the public June PDF linked from `shelf.html:118` with the corrected edition.
- [ ] Resume the second-edition brainstorm at open question 1 (section 6), then lay out approaches, write the design doc, get approval, and only then plan.

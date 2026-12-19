# TicketRouter

Teach a classifier with your own past tickets, in the browser, and let it route only what it is sure about. Training takes seconds and no ticket leaves the page.

![A ticket taking the track to the warranty team](docs/demo.png)

## What it does

- Learns from a CSV or JSON file with a text and a label column, up to 60,000 tickets and 300 labels
- Asks how often you want it to be right, and sends the rest to a person
- Shows past tickets that explain a decision, and the labels it mixes up most
- Routes a whole file, and marks tickets that repeat an earlier one

## Results

Official training and test parts of three public datasets:

| Dataset | Labels | Right label | Training time |
| --- | ---: | ---: | ---: |
| Banking77 | 77 | 90.2% | 12 s |
| CLINC150 | 150 | 92.0% | 21 s |
| PhoATIS (Vietnamese) | 24 | 92.2% | 5 s |

Fine-tuned BERT reaches 93.7% on Banking77 and a frozen BERT 87.2% ([Casanueva et al., 2020, table 3](https://arxiv.org/abs/2003.04807)).

**Does it keep its promise?** You ask for 95%, it decides how sure it must be from a self-test on your own tickets:

| Dataset | Wanted | Routed by the app | Right among those |
| --- | ---: | ---: | ---: |
| Banking77 | 95% | 89.4% | **95.6%** |
| Banking77 | 98% | 79.4% | 97.8% |
| CLINC150 | 95% | 100.0% | **92.0%** |
| PhoATIS | 95% | 100.0% | **92.2%** |

- **It keeps the promise on Banking77 and misses it by 3 points on the other two.** There the test questions differ more from the training ones, so the self-test was too hopeful. The app says so beside the slider.
- **Questions that fit no label are only caught with a strict setting.** At 98% it sent 87.5% of 1,000 such questions in CLINC150 to a person, at 95% none.

[Full report](reports/benchmark.md)

## How it works

```mermaid
flowchart LR
    A[Past tickets] --> B[Words, pairs, letter groups]
    B --> C[Softmax regression in a web worker]
    B --> D[Self-test on parts it has not seen]
    D --> E[How sure is sure enough]
    C --> F{New ticket}
    E --> F
    F -->|sure| G[Team]
    F -->|not sure| H[A person]
```

- **Letter groups of three and four** let it cope with typos and word endings in any language written with spaces.
- **The same file always gives the same model**, because the order of training is fixed.

## Limits

- It knows words, not meaning. Two wordings with no word in common look unrelated.
- The model lives until you close the page.
- The sample tickets are made up.

## Run it

Needs Node 22:

```bash
npm install
npm run dev
```

Checks: `npm test`, `npm run bench` (downloads the datasets), and `npm run build && npm run e2e`.

The site is static. To publish it on GitHub Pages, open Settings > Pages and set Source to GitHub Actions.

## The earlier version

[`python/`](python) holds the first experiment with routing and duplicate incidents.

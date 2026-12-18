# Results

## Every ticket routed

| Dataset | Training examples | Labels | Test examples | Right label | Training, with self-test | A ticket |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Banking77 | 10,003 | 77 | 3,080 | **90.2%** | 12 s | 0.05 ms |
| CLINC150 | 15,000 | 150 | 4,500 | **92.0%** | 21 s | 0.05 ms |
| PhoATIS (Vietnamese) | 4,478 | 24 | 893 | **92.2%** | 5 s | 0.04 ms |

## Only tickets it is sure about

You name the accuracy you want. The app works out how sure it must be from its self-test on the training examples, and sends the rest to a person. The last two columns show what then happened on the test examples.

| Dataset | Wanted | Routed by the app | Right among those |
| --- | ---: | ---: | ---: |
| Banking77 | 90% | 99.8% | 90.3% |
| Banking77 | 95% | 89.4% | 95.6% |
| Banking77 | 98% | 79.4% | 97.8% |
| CLINC150 | 90% | 100.0% | 92.0% |
| CLINC150 | 95% | 100.0% | 92.0% |
| CLINC150 | 98% | 89.0% | 96.9% |
| PhoATIS (Vietnamese) | 90% | 100.0% | 92.2% |
| PhoATIS (Vietnamese) | 95% | 100.0% | 92.2% |
| PhoATIS (Vietnamese) | 98% | 90.7% | 96.4% |

## Questions that fit no label

CLINC150 holds 1,000 questions outside its 150 topics. Share of them sent to a person:

| Wanted | Sent to a person |
| ---: | ---: |
| 90% | 0.0% |
| 95% | 0.0% |
| 98% | 87.5% |

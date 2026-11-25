import numpy as np
from common import *

def run():
    phrases=[('authentication','cannot sign in','password reset does not work'),('storage','disk has no free space','volume capacity exhausted'),('network','connection keeps dropping','packets are being lost')]
    train=[];labels=[];test=[];truth=[]
    for i,(group,a,b) in enumerate(phrases):
        train.extend([f'{a} on laptop {j}' for j in range(6)]);labels.extend([i]*6)
        test.extend([b+' on new device',a+' again']);truth.extend([i,i])
    features=encode(train+test);models=[fit(features[:len(train)],(np.array(labels)==i).astype(float)) for i in range(3)]
    scores=np.array([probability(features[len(train):],w) for w in models]).T;pred=scores.argmax(1)
    # Independently authored incident families; same topic is not always same incident.
    pair_text=['Password reset fails for account maple','Account maple cannot reset its password',
               'Account cedar cannot reset its password','Storage on node bronze is full']
    e=encode(pair_text);similarity=e@e.T;threshold=.8
    pairs=[(0,1,True),(0,2,False),(1,2,False),(0,3,False)]
    outcomes=[{'a':a,'b':b,'duplicate':label,'cosine':float(similarity[a,b]),'predicted':bool(similarity[a,b]>=threshold)} for a,b,label in pairs]
    return {'routing_accuracy':float(np.mean(pred==truth)),'duplicate_cases':outcomes,'duplicate_threshold':threshold,
            'checks':[check(not set(train)&set(test),'Routing texts separated'),check(similarity.shape==(4,4),'Actual pretrained pair similarities')],
            'scope':'Small authored ticket experiment with learned routing and fixed cosine duplicate threshold. Different accounts intentionally challenge topic-only matching.'}

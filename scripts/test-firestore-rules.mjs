// firebase emulators:exec --only firestore --project demo-receita-pronta "node --test scripts/test-firestore-rules.mjs"
import assert from 'node:assert/strict';
import test from 'node:test';
import { randomUUID } from 'node:crypto';
import { initializeApp, deleteApp } from 'firebase/app';
import {
  connectFirestoreEmulator, deleteDoc, doc, getDocFromServer, getFirestore,
  serverTimestamp, setDoc, updateDoc, collection, getDocs, where, query,
} from 'firebase/firestore';

test('somente o dono altera a receita, inclusive após a publicação', async t => {
  const projectId = 'demo-receita-pronta';
  const address = process.env.FIRESTORE_EMULATOR_HOST;
  assert.match(address || '', /^(localhost|127\.0\.0\.1):\d+$/, 'Inicie o teste pelo emulador local.');
  const [host, port] = address.split(':');
  const id = randomUUID();
  function client(uid) {
    const app = initializeApp({ projectId, apiKey: 'demo', appId: 'demo' }, randomUUID());
    t.after(() => deleteApp(app));
    const db = getFirestore(app);
    connectFirestoreEmulator(db, host, Number(port), uid ? { mockUserToken: { sub: uid } } : {});
    return db;
  }
  const alice = client('alice');
  const bob = client('bob');
  const guest = client();
  const ref = db => doc(db, 'receitasDoCaderno', id);
  const denied = promise => assert.rejects(promise, { code: 'permission-denied' });
  const draft = {
    nome: 'Pão de milho', autor: 'Alice', ownerId: 'alice', visibility: 'privada',
    ingredientes: [{ id: 1, nome: 'Fubá', quantia: '200' }], prepareMode: 'Misture.',
    criadoEm: serverTimestamp(),
  };
  await denied(setDoc(ref(bob), draft));
  await denied(setDoc(ref(guest), draft));
  await setDoc(ref(alice), draft);
  assert.equal((await getDocFromServer(ref(alice))).data().nome, draft.nome);
  await denied(getDocFromServer(ref(bob)));
  await updateDoc(ref(alice), { prepareMode: 'Misture e asse.' });
  await denied(updateDoc(ref(alice), { ownerId: 'bob' }));
  await denied(updateDoc(ref(bob), { ownerId: 'bob', visibility: 'publicada' }));
  await updateDoc(ref(alice), { visibility: 'publicada' });
  assert.equal((await getDocFromServer(ref(bob))).data().prepareMode, 'Misture e asse.');
  const publicFeed = await getDocs(query(collection(bob, 'receitasDoCaderno'), where('visibility', '==', 'publicada')));
  assert.ok(publicFeed.docs.some(recipe => recipe.id === id));
  await denied(getDocFromServer(ref(guest)));
  await denied(updateDoc(ref(bob), { ingredientes: [{ id: 1, nome: 'Fubá', quantia: '300' }] }));
  await denied(updateDoc(ref(bob), { nome: 'Outro nome' }));
  await denied(deleteDoc(ref(bob)));
  await denied(setDoc(doc(bob, 'receitas', id), draft));
  await updateDoc(ref(alice), { visibility: 'privada' });
  await denied(getDocFromServer(ref(bob)));
  await deleteDoc(ref(alice));
});

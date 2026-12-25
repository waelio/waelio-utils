import { decrypt } from './utils/decrypt';
import { encrypt } from './utils/encrypt';

export { encrypt, decrypt, encrypt as _encrypt, decrypt as _decrypt };

export default {
  encrypt,
  decrypt,
  _encrypt: encrypt,
  _decrypt: decrypt,
};

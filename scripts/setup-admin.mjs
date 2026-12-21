import {randomBytes,scryptSync} from 'node:crypto';
const password=randomBytes(24).toString('base64url'),salt=randomBytes(16).toString('hex');
console.log('Save this generated admin password in your password manager; it is shown only now:\n'+password);
console.log('\nIn Netlify, create the next two environment variables as secret values, scoped to Functions (all deploy contexts). Then redeploy. Never commit them to GitHub.\n');
console.log('CMS_PASSWORD_HASH='+salt+':'+scryptSync(password,salt,64).toString('hex'));
console.log('CMS_SESSION_SECRET='+randomBytes(48).toString('hex'));

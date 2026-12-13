// Après npm run build : node --test test/jury.test.cjs
const test = require('node:test')
const assert = require('node:assert/strict')
const { JwtService } = require('@nestjs/jwt')
const { AuthService } = require('../dist/auth/auth.service')
test('DG uniquement, trois rôles fixes et échéance commune', async () => {
  process.env.JWT_SECRET = require('node:crypto').randomBytes(32).toString('hex')
  const jwt = new JwtService({ secret: process.env.JWT_SECRET, signOptions: { expiresIn:'8h' } })
  const roles = { cp:'chef_projet', client:'maitre_ouvrage_externe', ct:'conducteur_travaux' }
  const users = {
    findOneById: async role => ({role, actif:true}),
    findByEmailAvecMotDePasse: async email => ({email, id:email, actif:true, role:roles[email.split('@')[0]]})
  }
  const service = new AuthService(users, jwt, {})
  await assert.rejects(service.invitations('chef_projet'))
  const codes = await service.invitations('directeur_general')
  assert.deepEqual(codes.map(x=>x.role), Object.values(roles))
  const original = Date.now
  try {
    Date.now = () => (codes[0].exp - 60)*1000
    for(const { code, role, exp } of codes) {
      const session = await service.rejoindre(code)
      const payload = jwt.verify(session.access_token)
      assert.equal(payload.exp,exp)
      assert.equal(payload.role,role)
      assert.equal(payload.jury,true)
      await assert.rejects(service.rejoindre(code.slice(0,-2)+'!!'))
    }
    await assert.rejects(service.rejoindre('1'+codes[0].code.slice(1)))
    Date.now = () => codes[0].exp*1000
    await assert.rejects(service.rejoindre(codes[0].code))
    const fresh = await service.invitations('directeur_general')
    assert.notEqual(fresh[0].code,codes[0].code)
    await service.rejoindre(fresh[0].code)
  } finally { Date.now = original }
})

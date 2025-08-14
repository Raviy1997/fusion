import { AbilityBuilder, Ability } from '@casl/ability'

export const AppAbility = Ability

/**
 * Please define your own Ability rules according to your app requirements.
 * We have just shown Admin and Client rules for demo purpose where
 * admin can manage everything and client can just visit ACL page
 */
const defineRulesFor = (role, subject, roles) => {
  const { can, rules } = new AbilityBuilder(AppAbility)
  const allowedRoles = roles?.map(r => r?.roleName)

  // if (role === 'Admin' || role === 'Sales Rep' || role === 'testing role' || role === 'Distributor' || role === 'National' || role === 'Regional') {
  if (allowedRoles?.includes(role)) {
    can('manage', 'all')
  } else if (role === 'client') {
    can(['read'], 'acl-page')
  } else {
    can(['read', 'create', 'update', 'delete'], subject)
  }

  return rules
}

export const buildAbilityFor = (role, subject, roles) => {
  return new AppAbility(defineRulesFor(role, subject, roles), {
    // https://casl.js.org/v5/en/guide/subject-type-detection
    // @ts-ignore
    detectSubjectType: object => object.type
  })
}

export const defaultACLObj = {
  action: 'manage',
  subject: 'all'
}

export default defineRulesFor

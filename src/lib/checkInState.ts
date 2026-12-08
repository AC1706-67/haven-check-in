// Check-in state: one reducer for everything about the current participant visit.
// Held in memory only. Never write any of this to browser storage.
export type Screen = 'signin' | 'disclosure' | 'demographics' | 'questionnaire' | 'confirmation' | 'naloxone' | 'naloxone-confirmation' | 'dashboard'
export type UserType = 'new' | 'returning' | 'naloxone' | null

export interface CheckInState {
  screen: Screen
  userType: UserType
  cardNumber: string
  firstName: string
  preferNotName: boolean
  signed: boolean
  address: string
  preferNotAddress: boolean
  zipCode: string
  phone: string
  preferNotPhone: boolean
  householdSize: string
  categoricalElig: string[]
  incomeAmount: string
  incomePeriod: string
  householdCrisis: string
  ageGroup: string
  gender: string
  race: string[]
  ethnicity: string
  insurance: string[]
  indicators: string[]
  services: string[]
  unhoused: string
  opioidUser: string
  stimulantUser: string
  referredToMAT: string
  onMAT: string
  overdoseWitnessed: string
  personSurvived: string
  narcanGiven: string
  overdoseZip: string
  nxQuantity: string
  nxCustomQty: string
  issuedCard: string
  participantId: string | null
  sessionId: string | null
  isLoading: boolean
  error: string | null
  activeTab: 'checkin' | 'naloxone'
}

export const initialCheckInState: CheckInState = {
  screen: 'signin',
  userType: null,
  cardNumber: '',
  firstName: '',
  preferNotName: false,
  signed: false,
  address: '',
  preferNotAddress: false,
  zipCode: '',
  phone: '',
  preferNotPhone: false,
  householdSize: '',
  categoricalElig: [],
  incomeAmount: '',
  incomePeriod: '',
  householdCrisis: '',
  ageGroup: '',
  gender: '',
  race: [],
  ethnicity: '',
  insurance: [],
  indicators: [],
  services: [],
  unhoused: '',
  opioidUser: '',
  stimulantUser: '',
  referredToMAT: '',
  onMAT: '',
  overdoseWitnessed: '',
  personSurvived: '',
  narcanGiven: '',
  overdoseZip: '',
  nxQuantity: '',
  nxCustomQty: '',
  issuedCard: '',
  participantId: null,
  sessionId: null,
  isLoading: false,
  error: null,
  activeTab: 'checkin',
}

export type CheckInAction =
  | { [K in keyof CheckInState]: { type: 'set'; key: K; value: CheckInState[K] } }[keyof CheckInState]
  | { type: 'reset' }

// 'reset' returns every field to its starting value. Call it on lock,
// sign out, finish and cancel so the next participant sees nothing.
export function checkInReducer(state: CheckInState, action: CheckInAction): CheckInState {
  switch (action.type) {
    case 'set':
      return { ...state, [action.key]: action.value }
    case 'reset':
      return initialCheckInState
    default:
      return state
  }
}

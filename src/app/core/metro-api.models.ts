export type UserRole = 'Passenger' | 'Staff';

export interface ApiEnvelope<T> {
  status: number;
  message: string;
  data: T;
}

export interface LoginTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface NetworkStop {
  stopId: string;
  code: string;
  name: string;
  orderIndex: number;
}

export interface StopReference {
  id: string;
  code: string;
  name: string;
  isActive: boolean;
}

export interface NetworkLine {
  id: string;
  code: string;
  name: string;
  defaultCapacity: number;
  isActive: boolean;
  stops: NetworkStop[];
}

export interface TripStopTime {
  stopId: string;
  stopCode: string;
  stopName: string;
  stopOrder: number;
  scheduledTime: string;
  expectedTime: string;
  isSkipped: boolean;
}

export interface ActiveDisruptionBadge {
  id: string;
  type: string;
  scope: string;
  delayMinutes: number | null;
  description: string;
}

export interface ScheduledTrip {
  tripTemplateId: string;
  lineId: string;
  lineCode: string;
  lineName: string;
  date: string;
  serviceDayType: string;
  isCancelled: boolean;
  effectiveDelayMinutes: number | null;
  occupancyLevel: string;
  stopTimes: TripStopTime[];
  activeDisruptions: ActiveDisruptionBadge[];
}

export interface ActiveDisruption {
  id: string;
  type: string;
  scope: string;
  targetLineId: string | null;
  targetTripTemplateId: string | null;
  startsAtUtc: string;
  endsAtUtc: string;
  delayMinutes: number | null;
  description: string;
  status: string;
  createdAtUtc: string;
}

export interface TicketType {
  id: string;
  name: string;
  price: number;
  validityDurationMinutes: number;
  conditionsOfUse: string;
  permittedJourneys: number | null;
  isOnSale: boolean;
}

export interface Ticket {
  id: string;
  ticketTypeId: string;
  typeName: string;
  price: number;
  conditionsOfUse: string;
  validityDurationMinutes: number;
  permittedJourneys: number | null;
  remainingJourneys: number | null;
  purchasedAtUtc: string;
  expiresAtUtc: string | null;
  state: string;
}

export interface Subscription {
  id: string;
  targetType: string;
  targetId: string;
  emailEnabled: boolean;
  inAppEnabled: boolean;
  isMuted: boolean;
  subscriberEmail: string | null;
  createdAtUtc: string;
}

export interface InAppNotification {
  id: string;
  eventType: string;
  title: string;
  body: string;
  createdAtUtc: string;
  readAtUtc: string | null;
}

export interface StaffTripOccupancy {
  tripTemplateId: string;
  lineId: string;
  date: string;
  capacity: number;
  occupancy: number;
  availableCapacity: number;
  level: string;
}

export interface ValidationReport {
  from: string;
  to: string;
  acceptedCount: number;
  rejectedCount: number;
  totalAttempts: number;
  rejectedByReason: Record<string, number>;
}

export type ServiceDayType = 'Weekday' | 'Saturday' | 'Sunday';

export type DisruptionType = 'Delay' | 'Cancellation' | 'Diversion' | 'Other';

export type DisruptionScope = 'Line' | 'Stop' | 'Trip' | 'PeriodOnLine';

export interface ValidationResult {
  accepted: boolean;
  duplicate: boolean;
  reasonCode: string | null;
  remainingJourneys: number | null;
  occupancy: number | null;
  ticketState: string | null;
}

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
}

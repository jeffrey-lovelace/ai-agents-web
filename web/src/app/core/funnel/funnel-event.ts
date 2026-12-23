// The closed lists that POST /api/funnel accepts. Keep them in step with FunnelEventRequest in the API.
export type FunnelEvent =
  | 'homeViewed'
  | 'packagesViewed'
  | 'guideViewed'
  | 'contactViewed'
  | 'guideStarted'
  | 'guideFinished'
  | 'packageSelected'
  | 'formStarted'
  | 'formSent'
  | 'formFailed';

export type VisitSource = 'direct' | 'search' | 'social' | 'other';

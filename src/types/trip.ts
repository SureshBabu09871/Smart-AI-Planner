export type TripSummary = {
  id: string; tripName: string; destination: string; startDate: string; endDate: string;
  travelers: number; budget: number; currency: string; travelStyle: string; isFavorite: boolean; estimatedTotal: number | null;
};

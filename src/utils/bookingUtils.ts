export type ServiceType = 'individual' | 'group' | 'exam' | 'corporate';

export interface ServiceDetails {
  title: string;
  duration: string;
  durationMinutes: number;
  bufferMinutes: number;
  totalBlockMinutes: number;
  price: string;
  note?: string;
}

export const serviceDetails: Record<ServiceType, ServiceDetails> = {
  individual: { 
    title: 'Individual French Class Session', 
    duration: '1 hr', 
    durationMinutes: 60,
    bufferMinutes: 30,
    totalBlockMinutes: 90,
    price: 'C$1' 
  },
  group: { 
    title: 'Group French Class Session', 
    duration: '1 hr 30 min', 
    durationMinutes: 90,
    bufferMinutes: 30,
    totalBlockMinutes: 120,
    price: 'C$200', 
    note: 'Requires a minimum of 3 persons and a maximum of 5 persons. Only one person can register on behalf of the group.' 
  },
  exam: { 
    title: 'French Exam Preparation', 
    duration: '1 hr', 
    durationMinutes: 60,
    bufferMinutes: 30,
    totalBlockMinutes: 90,
    price: 'C$100' 
  },
  corporate: { 
    title: 'Corporate Team Training Request', 
    duration: 'Varies', 
    durationMinutes: 60, // Default duration for corporate
    bufferMinutes: 0,
    totalBlockMinutes: 0, // Corporate doesn't use fixed time slots
    price: 'Price varies' 
  }
};

// Parse time string (e.g., "09:00 AM") to minutes since midnight
export function parseTime(timeStr: string): number {
  const [time, period] = timeStr.split(' ');
  const [hours, minutes] = time.split(':').map(Number);
  
  let totalMinutes = hours * 60 + minutes;
  
  if (period === 'PM' && hours !== 12) {
    totalMinutes += 12 * 60;
  } else if (period === 'AM' && hours === 12) {
    totalMinutes = minutes;
  }
  
  return totalMinutes;
}

// Format minutes since midnight to time string (e.g., "09:00 AM")
export function formatTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  
  if (hours === 0) {
    return `12:${mins.toString().padStart(2, '0')} AM`;
  } else if (hours < 12) {
    return `${hours}:${mins.toString().padStart(2, '0')} AM`;
  } else if (hours === 12) {
    return `12:${mins.toString().padStart(2, '0')} PM`;
  } else {
    return `${hours - 12}:${mins.toString().padStart(2, '0')} PM`;
  }
}

// Get all 30-minute time slots that a session covers
export function getCoveredTimes(startTime: string, durationMinutes: number, bufferMinutes: number = 0): string[] {
  const startMinutes = parseTime(startTime);
  const coveredTimes: string[] = [];
  
  // Include the start time and all 30-minute intervals within the duration + buffer
  const totalMinutes = durationMinutes + bufferMinutes;
  for (let i = 0; i < totalMinutes; i += 30) {
    const timeMinutes = startMinutes + i;
    coveredTimes.push(formatTime(timeMinutes));
  }
  
  return coveredTimes;
}

// Generate available time slots from 7:00 AM to 9:30 PM EST (30-minute intervals)
export function generateAvailableTimes(): string[] {
  const times: string[] = [];
  
  // Start at 7:00 AM (420 minutes) and end at 9:30 PM (1410 minutes)
  for (let minutes = 420; minutes <= 1410; minutes += 30) {
    times.push(formatTime(minutes));
  }
  
  return times;
}

// Generate selectable start times for admin based on service type
export function generateSelectableStartTimes(serviceType: ServiceType): string[] {
  const times: string[] = [];
  const service = serviceDetails[serviceType];
  
  // For corporate, return empty array as they don't use fixed time slots
  if (serviceType === 'corporate' || service.totalBlockMinutes === 0) {
    return [];
  }
  
  const totalBlockMinutes = service.totalBlockMinutes;
  
  // Start at 7:00 AM (420 minutes) and calculate valid start times
  // End time is 9:30 PM (1410 minutes), so last valid start time depends on service duration
  const dayEndMinutes = 1410; // 9:30 PM
  
  for (let startMinutes = 420; startMinutes <= dayEndMinutes; startMinutes += totalBlockMinutes) {
    // Check if this session (duration + buffer) would end before or at 9:30 PM
    if (startMinutes + service.durationMinutes <= dayEndMinutes) {
      times.push(formatTime(startMinutes));
    }
  }
  
  return times;
}

// Check if a time slot can accommodate a full session duration
export function canAccommodateSession(
  startTime: string, 
  durationMinutes: number, 
  bufferMinutes: number,
  availableSlots: { time: string; is_available: boolean }[]
): boolean {
  const requiredTimes = getCoveredTimes(startTime, durationMinutes, bufferMinutes);
  
  return requiredTimes.every(time => {
    const slot = availableSlots.find(s => s.time === time);
    return slot && slot.is_available;
  });
}
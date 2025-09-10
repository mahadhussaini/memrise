'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuthStore } from '@/store/authStore';
import { useLearningStore } from '@/store/learningStore';
import {
  Calendar,
  Clock,
  DollarSign,
  Star,
  Plus,
  ChevronLeft,
  ChevronRight,
  Video
} from 'lucide-react';

interface Tutor {
  id: string;
  name: string;
  languages: string[];
  rating: number;
  reviewCount: number;
  hourlyRate: number;
  currency: string;
}

interface TutoringSession {
  id: string;
  tutorId: string;
  studentId: string;
  date: Date;
  duration: number;
  language: string;
  topic: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  price: number;
}

export function TutoringScheduler() {
  const { user } = useAuthStore();
  const { addXP } = useLearningStore();

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTutor, setSelectedTutor] = useState<Tutor | null>(null);
  const [bookedSessions, setBookedSessions] = useState<TutoringSession[]>([]);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingDetails, setBookingDetails] = useState({
    language: '',
    topic: '',
    duration: 30,
    notes: ''
  });

  const tutors: Tutor[] = [
    {
      id: 'tutor-1',
      name: 'María González',
      languages: ['Spanish', 'English'],
      rating: 4.9,
      reviewCount: 127,
      hourlyRate: 25,
      currency: 'USD'
    },
    {
      id: 'tutor-2',
      name: 'Pierre Dubois',
      languages: ['French', 'English'],
      rating: 4.8,
      reviewCount: 94,
      hourlyRate: 28,
      currency: 'USD'
    }
  ];


  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate);
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setSelectedDate(newDate);
  };

  const hasSessionsOnDate = (date: Date) => {
    return bookedSessions.some(session =>
      session.date.toDateString() === date.toDateString()
    );
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();

    const days = [];
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }

    return days;
  };

  const confirmBooking = () => {
    if (!selectedTutor) return;

    const newSession: TutoringSession = {
      id: `session-${Date.now()}`,
      tutorId: selectedTutor.id,
      studentId: user?.id || 'student-1',
      date: selectedDate,
      duration: bookingDetails.duration,
      language: bookingDetails.language,
      topic: bookingDetails.topic,
      status: 'scheduled',
      price: (selectedTutor.hourlyRate / 60) * bookingDetails.duration
    };

    setBookedSessions(prev => [...prev, newSession]);
    setShowBookingModal(false);
    addXP(100); // XP for booking a tutoring session
  };

    const daysInMonth = getDaysInMonth(selectedDate);
    const startingDayOfWeek = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1).getDay();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Live Tutoring</h1>
        <p className="text-xl text-muted-foreground">
          Connect with expert tutors for personalized language coaching
        </p>
      </div>

      {/* Tutor Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Choose a Tutor</CardTitle>
          <CardDescription>Select from our expert language tutors</CardDescription>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tutors.map(tutor => (
              <Card
                key={tutor.id}
                className={`cursor-pointer transition-all ${
                  selectedTutor?.id === tutor.id ? 'ring-2 ring-primary' : 'hover:shadow-md'
                }`}
                onClick={() => setSelectedTutor(tutor)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center space-x-4 mb-3">
                    <div className="h-12 w-12 rounded-full bg-gradient-to-r from-green-500 to-blue-600 flex items-center justify-center text-white font-bold">
                      {tutor.name.split(' ').map(n => n[0]).join('')}
                    </div>

                    <div>
                      <h3 className="font-semibold">{tutor.name}</h3>
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span>{tutor.rating} ({tutor.reviewCount} reviews)</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-3">
                    {tutor.languages.map(language => (
                      <span key={language} className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-xs">
                        {language}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-primary">
                      ${tutor.hourlyRate}/hr
                    </span>
                    <Button size="sm">
                      Book Session
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Calendar */}
      {selectedTutor && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center">
                <Calendar className="h-5 w-5 mr-2" />
                {selectedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </CardTitle>

              <div className="flex space-x-2">
                <Button variant="outline" size="sm" onClick={() => navigateMonth('prev')}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={() => navigateMonth('next')}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <div className="grid grid-cols-7 gap-1 mb-4">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="p-2 text-center text-sm font-medium text-muted-foreground">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {/* Empty cells for days before the first day of the month */}
              {Array.from({ length: startingDayOfWeek }, (_, i) => (
                <div key={`empty-${i}`} className="p-2" />
              ))}

              {daysInMonth.map(day => {
                const hasSessions = hasSessionsOnDate(day);
                const isToday = day.toDateString() === new Date().toDateString();

                return (
                  <button
                    key={day.getDate()}
                    onClick={() => setSelectedDate(day)}
                    className={`p-2 text-center hover:bg-muted/50 transition-colors ${
                      day.toDateString() === selectedDate.toDateString() ? 'bg-primary text-primary-foreground' :
                      isToday ? 'bg-muted font-bold' : ''
                    }`}
                  >
                    <div className="relative">
                      {day.getDate()}
                      {hasSessions && (
                        <div className="absolute -top-1 -right-1 h-2 w-2 bg-blue-500 rounded-full" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-4">
              <Button
                onClick={() => setShowBookingModal(true)}
                className="w-full"
                disabled={!selectedTutor}
              >
                <Plus className="h-4 w-4 mr-2" />
                Book Session for {selectedDate.toLocaleDateString()}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* My Sessions */}
      <Card>
        <CardHeader>
          <CardTitle>My Sessions</CardTitle>
          <CardDescription>Your upcoming and past tutoring sessions</CardDescription>
        </CardHeader>

        <CardContent>
          {bookedSessions.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No sessions booked</h3>
              <p className="text-muted-foreground">
                Book your first tutoring session to get started
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {bookedSessions.map(session => {
                const tutor = tutors.find(t => t.id === session.tutorId);
                if (!tutor) return null;

                return (
                  <Card key={session.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-r from-green-500 to-blue-600 flex items-center justify-center text-white font-bold">
                            {tutor.name.split(' ').map(n => n[0]).join('')}
                          </div>

                          <div>
                            <h4 className="font-semibold">{tutor.name}</h4>
                            <p className="text-sm text-muted-foreground">
                              {session.language} • {session.topic}
                            </p>
                          </div>
                        </div>

                        <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                          session.status === 'scheduled' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                          session.status === 'completed' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                          'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                        }`}>
                          {session.status}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                        <div className="flex items-center space-x-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">
                            {session.date.toLocaleDateString()}
                          </span>
                        </div>

                        <div className="flex items-center space-x-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{session.duration} minutes</span>
                        </div>

                        <div className="flex items-center space-x-2">
                          <DollarSign className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">${session.price.toFixed(2)}</span>
                        </div>
                      </div>

                      <div className="flex space-x-2">
                        {session.status === 'scheduled' && (
                          <>
                            <Button size="sm">
                              <Video className="h-4 w-4 mr-1" />
                              Join Session
                            </Button>
                            <Button variant="outline" size="sm">
                              Reschedule
                            </Button>
                            <Button variant="outline" size="sm" className="text-red-600">
                              Cancel
                            </Button>
                          </>
                        )}

                        {session.status === 'completed' && (
                          <Button variant="outline" size="sm">
                            Leave Review
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Booking Modal */}
      {showBookingModal && selectedTutor && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">Book Session</h3>

            <div className="space-y-4 mb-6">
              <div>
                <label className="text-sm font-medium mb-2 block">Language</label>
                <select
                  value={bookingDetails.language}
                  onChange={(e) => setBookingDetails(prev => ({ ...prev, language: e.target.value }))}
                  className="w-full p-2 border rounded-md"
                >
                  {selectedTutor.languages.map(lang => (
                    <option key={lang} value={lang}>{lang}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Topic</label>
                <Input
                  value={bookingDetails.topic}
                  onChange={(e) => setBookingDetails(prev => ({ ...prev, topic: e.target.value }))}
                  placeholder="e.g., Business vocabulary, Grammar review..."
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Duration</label>
                <select
                  value={bookingDetails.duration}
                    onChange={(e) => setBookingDetails((prev) => ({ ...prev, duration: parseInt(e.target.value) }))}
                  className="w-full p-2 border rounded-md"
                >
                  <option value={30}>30 minutes - ${selectedTutor.hourlyRate * 0.5}</option>
                  <option value={60}>60 minutes - ${selectedTutor.hourlyRate}</option>
                </select>
              </div>
            </div>

            <div className="flex space-x-3">
              <Button onClick={confirmBooking} className="flex-1">
                <Calendar className="h-4 w-4 mr-2" />
                Confirm Booking
              </Button>
              <Button variant="outline" onClick={() => setShowBookingModal(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

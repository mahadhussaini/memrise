'use client';

import { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useLearningStore } from '@/store/learningStore';
import {
  Smartphone,
  Hand,
  Move,
  ZoomIn
} from 'lucide-react';
import { motion, useMotionValue, PanInfo } from 'framer-motion';

interface GestureControlsProps {
  children: React.ReactNode;
}

interface TouchGesture {
  type: 'swipe' | 'tap' | 'pinch' | 'rotate' | 'pan';
  direction?: 'left' | 'right' | 'up' | 'down';
  velocity?: number;
}

interface DeviceCapabilities {
  hasTouch: boolean;
  hasGyroscope: boolean;
  hasAccelerometer: boolean;
  screenSize: 'mobile' | 'tablet' | 'desktop';
  orientation: 'portrait' | 'landscape';
}

export function GestureControls({ children }: GestureControlsProps) {
  const [gesturesEnabled, setGesturesEnabled] = useState(true);
  const [deviceCapabilities, setDeviceCapabilities] = useState<DeviceCapabilities>({
    hasTouch: false,
    hasGyroscope: false,
    hasAccelerometer: false,
    screenSize: 'desktop',
    orientation: 'landscape'
  });
  const [gestureHistory, setGestureHistory] = useState<TouchGesture[]>([]);
  const [hapticFeedback, setHapticFeedback] = useState(false);
  const [showTutorial] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useMotionValue(0);
  const scale = useMotionValue(1);

  const { addXP } = useLearningStore();

  // Detect device capabilities
  useState(() => {
    const detectCapabilities = () => {
      const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      const hasGyroscope = 'Gyroscope' in window;
      const hasAccelerometer = 'Accelerometer' in window;

      const screenWidth = window.innerWidth;
      let screenSize: DeviceCapabilities['screenSize'] = 'desktop';
      if (screenWidth < 768) screenSize = 'mobile';
      else if (screenWidth < 1024) screenSize = 'tablet';

      const orientation: DeviceCapabilities['orientation'] =
        window.innerHeight > window.innerWidth ? 'portrait' : 'landscape';

      setDeviceCapabilities({
        hasTouch,
        hasGyroscope,
        hasAccelerometer,
        screenSize,
        orientation
      });
    };

    detectCapabilities();
    window.addEventListener('resize', detectCapabilities);
    window.addEventListener('orientationchange', detectCapabilities);

    return () => {
      window.removeEventListener('resize', detectCapabilities);
      window.removeEventListener('orientationchange', detectCapabilities);
    };
  });

  const recordGesture = (gesture: TouchGesture) => {
    setGestureHistory(prev => [...prev.slice(-9), gesture]);
    addXP(1); // Small XP for gesture interactions
  };

  const handlePan = (_event: unknown, info: PanInfo) => {
    if (!gesturesEnabled) return;

    const { velocity } = info;
    // Calculate angle if needed for future features
    // const angle = Math.atan2(velocity.y, velocity.x) * (180 / Math.PI);

    if (Math.abs(velocity.x) > 500 || Math.abs(velocity.y) > 500) {
      recordGesture({
        type: 'pan',
        velocity: Math.sqrt(velocity.x ** 2 + velocity.y ** 2)
      });
    }
  };

  const triggerHapticFeedback = () => {
    if (hapticFeedback && 'vibrate' in navigator) {
      navigator.vibrate(50);
    }
  };

  const gestureTutorials = [
    {
      gesture: 'Swipe Left/Right',
      description: 'Navigate between lessons or flashcards',
      icon: Move,
      example: 'Swipe to see next question'
    },
    {
      gesture: 'Double Tap',
      description: 'Reveal answer or play audio',
      icon: Hand,
      example: 'Double tap to show translation'
    },
    {
      gesture: 'Pinch to Zoom',
      description: 'Zoom in/out on images or text',
      icon: ZoomIn,
      example: 'Pinch to enlarge vocabulary words'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Device Info and Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center">
              <Smartphone className="h-5 w-5 mr-2" />
              Mobile Gestures
            </div>
              <Button
                variant={gesturesEnabled ? "primary" : "outline"}
                size="sm"
                onClick={() => setGesturesEnabled(!gesturesEnabled)}
              >
              <Smartphone className="h-4 w-4 mr-2" />
              {gesturesEnabled ? 'Enabled' : 'Disabled'}
            </Button>
          </CardTitle>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="text-center p-3 bg-muted/50 rounded-lg">
              <div className={`h-3 w-3 rounded-full mx-auto mb-2 ${
                deviceCapabilities.hasTouch ? 'bg-green-500' : 'bg-gray-400'
              }`} />
              <div className="text-sm font-medium">Touch</div>
              <div className="text-xs text-muted-foreground">
                {deviceCapabilities.hasTouch ? 'Supported' : 'Not Available'}
              </div>
            </div>

            <div className="text-center p-3 bg-muted/50 rounded-lg">
              <div className={`h-3 w-3 rounded-full mx-auto mb-2 ${
                deviceCapabilities.hasGyroscope ? 'bg-green-500' : 'bg-gray-400'
              }`} />
              <div className="text-sm font-medium">Gyroscope</div>
              <div className="text-xs text-muted-foreground">
                {deviceCapabilities.hasGyroscope ? 'Supported' : 'Not Available'}
              </div>
            </div>

            <div className="text-center p-3 bg-muted/50 rounded-lg">
              <div className="text-sm font-medium">Screen</div>
              <div className="text-xs text-muted-foreground capitalize">
                {deviceCapabilities.screenSize}
              </div>
              <div className="text-xs text-muted-foreground">
                {deviceCapabilities.orientation}
              </div>
            </div>

            <div className="text-center p-3 bg-muted/50 rounded-lg">
              <div className="text-sm font-medium">Haptic</div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setHapticFeedback(!hapticFeedback)}
                className="text-xs"
              >
                {hapticFeedback ? 'On' : 'Off'}
              </Button>
            </div>
          </div>

          {/* Gesture History */}
          {gestureHistory.length > 0 && (
            <div className="mt-4">
              <h4 className="font-medium mb-2">Recent Gestures</h4>
              <div className="flex flex-wrap gap-2">
                {gestureHistory.slice(-5).map((gesture, index) => (
                  <div key={index} className="px-2 py-1 bg-muted rounded text-xs">
                    {gesture.type}
                    {gesture.direction && ` ${gesture.direction}`}
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Gesture Tutorial */}
      {showTutorial && (
        <Card>
          <CardHeader>
            <CardTitle>Gesture Tutorial</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {gestureTutorials.map((tutorial, index) => (
                <div key={index} className="p-4 bg-muted/50 rounded-lg">
                  <div className="flex items-center space-x-3 mb-2">
                    <tutorial.icon className="h-6 w-6 text-primary" />
                    <h4 className="font-medium">{tutorial.gesture}</h4>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{tutorial.description}</p>
                  <p className="text-xs text-primary">{tutorial.example}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Interactive Content Area */}
      <Card>
        <CardContent className="p-0">
          <motion.div
            ref={containerRef}
            className="relative overflow-hidden"
            style={{ x, y, rotate, scale }}
            drag={gesturesEnabled && deviceCapabilities.hasTouch}
            dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
            onPan={handlePan}
            whileDrag={{ scale: 1.05 }}
            onDragEnd={() => triggerHapticFeedback()}
          >
            <div className="min-h-[400px] flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20">
              {children}
            </div>

            {/* Gesture Indicators */}
            {gesturesEnabled && deviceCapabilities.hasTouch && (
              <div className="absolute top-4 left-4 right-4 flex justify-between pointer-events-none">
                <motion.div
                  className="bg-black/80 text-white px-3 py-2 rounded-lg text-sm"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1 }}
                >
                  Swipe to navigate
                </motion.div>

                <motion.div
                  className="bg-black/80 text-white px-3 py-2 rounded-lg text-sm"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 2 }}
                >
                  Double tap to interact
                </motion.div>
              </div>
            )}
          </motion.div>
        </CardContent>
      </Card>

      {/* Mobile Controls */}
      {deviceCapabilities.screenSize === 'mobile' && (
        <Card>
          <CardHeader>
            <CardTitle>Mobile Controls</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <h4 className="font-medium text-sm">Navigation</h4>
                <Button variant="outline" size="sm" className="w-full">
                  <Move className="h-4 w-4 mr-1" />
                  Swipe Left
                </Button>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium text-sm">Actions</h4>
                <Button variant="outline" size="sm" className="w-full">
                  <Hand className="h-4 w-4 mr-1" />
                  Double Tap
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

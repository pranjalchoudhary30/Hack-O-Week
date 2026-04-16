import { useState, useCallback, useEffect } from 'react';
import { mockItineraries } from '../data/mockItineraries';

export function useChatSimulation(activeTab) {
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [step, setStep] = useState(0); 
  const [tripData, setTripData] = useState({ destination: '', days: 3, budget: '' });

  // Reset or prefill simulation based on the active sidebar tab
  useEffect(() => {
    setIsTyping(false);
    if (activeTab === 'tokyo') {
      setMessages([
        { role: 'user', content: 'Plan a trip to Tokyo' },
        { role: 'ai', content: 'Awesome choice! How many days are you planning to stay in Tokyo?' },
        { role: 'user', content: '5 days' },
        { role: 'ai', content: 'Got it, 5 days! And what is your approximate budget per person?' },
        { role: 'user', content: '$2000' },
        { role: 'ai', content: 'Perfect. Generating a personalized itinerary for you now...' },
        { role: 'ai', itinerary: true, data: { ...mockItineraries.tokyo, days: 5, budget: '$2000', destination: 'Tokyo Spring Tour' } },
        { role: 'ai', content: 'I hope this itinerary helps! Let me know if you would like me to adjust any activities.' }
      ]);
      setStep(4); // Chat is complete
    } else if (activeTab === 'alps') {
      const alpsData = mockItineraries.fallback; 
      const customizedAlps = {
        ...alpsData,
        destination: "Swiss Alps Ski Trip",
        theme: "Winter Sports & Chalets",
        days: 4,
        budget: "€1500",
        schedule: [
          { day: 1, title: "Arrival & Rental", activities: ["Check into mountain chalet", "Rent ski equipment", "Warm cheese fondue dinner"] },
          { day: 2, title: "Beginner Slopes", activities: ["Morning ski lessons", "Lunch at mid-mountain lodge", "Afternoon free skiing"] },
          { day: 3, title: "High Peaks", activities: ["Gondola to the highest peak", "Advanced trails or scenic snowshoeing", "Apres-ski hot chocolate"] },
          { day: 4, title: "Relaxation & Departure", activities: ["Morning session at a thermal spa", "Souvenir shopping in the village", "Depart for airport"] }
        ]
      };

      setMessages([
        { role: 'user', content: 'I want to go skiing in the Alps' },
        { role: 'ai', content: 'Awesome choice! How many days are you planning to stay in the Alps?' },
        { role: 'user', content: '4' },
        { role: 'ai', content: 'Got it, 4 days! And what is your approximate budget per person?' },
        { role: 'user', content: '€1500' },
        { role: 'ai', content: 'Perfect. Generating a personalized itinerary for you now...' },
        { role: 'ai', itinerary: true, data: customizedAlps },
        { role: 'ai', content: 'I hope this itinerary helps! Let me know if you would like me to adjust any activities.' }
      ]);
      setStep(4);
    } else {
      // New Session
      setMessages([
        {
          role: 'ai',
          content: "Hello! I am VoyageAI 🌍✨ Let's plan your dream trip. To get started, what destination do you have in mind? (Try 'Tokyo', 'Paris', 'Bali', 'Rome', or 'New York')"
        }
      ]);
      setStep(0);
      setTripData({ destination: '', days: 3, budget: '' });
    }
  }, [activeTab]);

  const handleSendMessage = useCallback((text) => {
    // If the chat is already finished (user clicked past history item)
    if (step >= 4) {
      setMessages(prev => [...prev, 
        { role: 'user', content: text }, 
        { role: 'ai', content: 'This plan is already finalized in your history! Please start a "New Planning Session" to plan something else.' }
      ]);
      return;
    }

    // Add user message
    setMessages(prev => [...prev, { role: 'user', content: text }]);
    setIsTyping(true);

    // Simulate network delay
    setTimeout(() => {
      let aiResponse = "";
      
      if (step === 0) {
        setTripData(prev => ({ ...prev, destination: text }));
        aiResponse = `Awesome choice! How many days are you planning to stay in ${text}?`;
        setStep(1);
      } else if (step === 1) {
        const parsedNumber = parseInt(text.replace(/[^0-9]/g, ''), 10);
        const days = isNaN(parsedNumber) ? 3 : parsedNumber;
        setTripData(prev => ({ ...prev, days }));
        
        aiResponse = `Got it, ${days} days! And what is your approximate budget per person?`;
        setStep(2);
      } else if (step === 2) {
        setTripData(prev => ({ ...prev, budget: text }));
        aiResponse = "Perfect. Generating a personalized itinerary for you now...";
        setStep(3);
        
        setTimeout(() => {
          setMessages(prev => {
            const destLower = tripData.destination.toLowerCase();
            let matchedKey = 'fallback';
            
            if (destLower.includes('tokyo') || destLower.includes('japan')) matchedKey = 'tokyo';
            else if (destLower.includes('paris') || destLower.includes('france')) matchedKey = 'paris';
            else if (destLower.includes('bali') || destLower.includes('indonesia')) matchedKey = 'bali';
            else if (destLower.includes('rome') || destLower.includes('italy')) matchedKey = 'rome';
            else if (destLower.includes('new york') || destLower.includes('nyc')) matchedKey = 'newyork';
            
            const baseData = mockItineraries[matchedKey];
            
            let generatedSchedule = [];
            for (let i = 0; i < tripData.days; i++) {
              const baseDay = baseData.schedule[i % baseData.schedule.length];
              generatedSchedule.push({
                ...baseDay,
                day: i + 1,
                title: i >= baseData.schedule.length ? `Further Explore: ${baseDay.title}` : baseDay.title
              });
            }

            const cleanDest = tripData.destination.trim() ? tripData.destination : 'Your Trip';
            
            const generatedItinerary = {
              ...baseData,
              destination: matchedKey === 'fallback' ? cleanDest : baseData.destination,
              days: tripData.days,
              budget: text,
              schedule: generatedSchedule
            };

            return [
              ...prev,
              { role: 'ai', itinerary: true, data: generatedItinerary }
            ];
          });
          setIsTyping(false);
          setStep(4);
        }, 2000);
      } else if (step === 3) {
        aiResponse = "I hope this itinerary helps! Let me know if you would like me to adjust any activities or days. To start over, simply refresh the page!";
      }

      if (step !== 2) {
        setMessages(prev => [...prev, { role: 'ai', content: aiResponse }]);
        setIsTyping(false);
      }
    }, 1500);
  }, [step, tripData]);

  return { messages, isTyping, handleSendMessage };
}


"use client"

import type { FC } from 'react';
import { cn } from '@/lib/utils';
import { Home, PiggyBank, Bell, Receipt } from './Icons';

interface BottomNavBarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const navItems = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'expenses', label: 'Expenses', icon: Receipt },
  { id: 'savings', label: 'Savings', icon: PiggyBank },
  { id: 'notifications', label: 'Alerts', icon: Bell },
];

const BottomNavBar: FC<BottomNavBarProps> = ({ activeTab, setActiveTab }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 h-auto bg-background border-t border-border z-50">
      <div className="flex justify-around items-center px-4 pb-3 pt-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "flex flex-1 flex-col items-center justify-end gap-1 text-accent/60",
              { "text-primary font-bold": activeTab === item.id }
            )}
          >
            <div className="flex h-8 items-center justify-center">
              <item.icon className={cn("h-6 w-6", activeTab === item.id ? "text-primary" : "text-accent/60")} />
            </div>
            <p className="text-xs font-medium leading-normal tracking-[0.015em]">{item.label}</p>
          </button>
        ))}
      </div>
       <div className="h-5 bg-background"></div>
    </div>
  );
};

export default BottomNavBar;

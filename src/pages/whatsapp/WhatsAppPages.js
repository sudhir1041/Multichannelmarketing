import React from 'react';
import WhatsAppCampaignsPage from './WhatsAppCampaignsPage';
import WhatsAppCreateCampaignPage from './WhatsAppCreateCampaignPage';
import Dashboard from './Dashboard';
import Inbox from './Inbox';
import Phonebook from './Phonebook';
import Automations from './Automations';
import Chatbot from './Chatbot';
import Settings from './Settings';
import Templates from './Templates';

export const CampaignsPage = WhatsAppCampaignsPage;
export const CreateCampaignPage = WhatsAppCreateCampaignPage;
export const DashboardPage = Dashboard;
export const InboxPage = Inbox;
export const PhonebookPage = Phonebook;
export const AutomationsPage = Automations;
export const ChatbotPage = Chatbot;
export const SettingsPage = Settings;
export const TemplatesPage = Templates;

export { default as ApiAccessPage } from './ApiAccess';
export { default as BroadcastPage } from './Broadcast';

export const MoreFeaturesPage = () => (
  <div className="p-8">
     <h2 className="text-4xl font-black text-gray-900 mb-8 tracking-tight">System Extensions</h2>
     <div className="p-20 bg-white rounded-[3rem] border border-gray-100 shadow-xl text-center">
        <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-8">
           <span className="text-4xl">🚀</span>
        </div>
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-relaxed max-w-sm mx-auto">
           The propagation matrix is awaiting additional neural nodes. More advanced marketing modules are coming soon.
        </p>
     </div>
  </div>
);

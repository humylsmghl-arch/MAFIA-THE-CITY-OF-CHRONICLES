
import React, { useState, useEffect } from 'react';
import { AVATAR_DATA } from '../constants';
import { UserProfile, IAPProduct } from '../types';
import { billingService } from '../services/billingService';
import AHBadge from './AHBadge';

interface StoreProps {
  userProfile: UserProfile;
  onPurchase: (avatarUrl: string, price: number) => void;
  onIAPPurchase: (productId: string) => void;
  onClose: () => void;
}

const Store: React.FC<StoreProps> = ({ userProfile, onPurchase, onIAPPurchase, onClose }) => {
  const [iapProducts, setIapProducts] = useState<IAPProduct[]>([]);

  useEffect(() => {
    const fetchIAP = async () => {
      const products = await billingService.getProducts();
      setIapProducts(products);
    };
    fetchIAP();
  }, []);

  const removeAdsProduct = iapProducts.find(p => p.id === 'remove_ads');
  const mafiaFriendsProduct = iapProducts.find(p => p.id === 'mafia_friends');

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl animate-in fade-in duration-500">
      <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-[3rem] max-w-3xl w-full max-h-[85vh] overflow-hidden flex flex-col shadow-[0_0_100px_rgba(220,38,38,0.2)]">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-serif text-white italic">The Boutique</h2>
            <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mt-1">Upgrade your identity & status</p>
          </div>
          <div className="flex items-center gap-4">
            <AHBadge balance={userProfile.ahBalance} />
            <button onClick={onClose} className="w-10 h-10 rounded-full border border-zinc-800 flex items-center justify-center text-zinc-500 hover:text-white transition-colors">
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar pb-8 space-y-10">
          {/* Permanent Upgrades Section (IAP) */}
          <section className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-[0.3em] text-red-600 border-b border-red-900/30 pb-2">Permanent Protocols</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className={`p-6 bg-zinc-950 border-2 rounded-3xl transition-all ${userProfile.isAdFree ? 'border-emerald-600 opacity-60' : 'border-zinc-800 hover:border-red-600'}`}>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-zinc-900 rounded-2xl flex items-center justify-center text-red-600 text-xl">
                    <i className="fa-solid fa-ban"></i>
                  </div>
                  <div>
                    <h4 className="text-white font-bold text-sm">Remove Ads</h4>
                    <p className="text-[9px] text-zinc-500 uppercase font-black">One-time purchase</p>
                  </div>
                </div>
                <p className="text-xs text-zinc-400 mb-6">Permanently disable all sponsored broadcasts and mission skip ads.</p>
                {userProfile.isAdFree ? (
                   <div className="text-emerald-500 font-black uppercase text-[10px] tracking-widest text-center py-2 bg-emerald-950/20 rounded-xl">PROTOCOL ACTIVE</div>
                ) : (
                  <button onClick={() => onIAPPurchase('remove_ads')} className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-black rounded-2xl text-[11px] uppercase tracking-widest transition-all">
                    Remove Ads (One-time purchase) {removeAdsProduct ? ` - ${removeAdsProduct.price}` : ''}
                  </button>
                )}
              </div>

              <div className={`p-6 bg-zinc-950 border-2 rounded-3xl transition-all ${userProfile.mafiaFriendsUnlocked ? 'border-emerald-600 opacity-60' : 'border-zinc-800 hover:border-red-600'}`}>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-zinc-900 rounded-2xl flex items-center justify-center text-red-600 text-xl">
                    <i className="fa-solid fa-mask"></i>
                  </div>
                  <div>
                    <h4 className="text-white font-bold text-sm">Mafia Specialist</h4>
                    <p className="text-[9px] text-zinc-500 uppercase font-black">Friends mode unlock</p>
                  </div>
                </div>
                <p className="text-xs text-zinc-400 mb-6">Unlock the ability to select the Mafia role in local and private Friends matches.</p>
                {userProfile.mafiaFriendsUnlocked ? (
                   <div className="text-emerald-500 font-black uppercase text-[10px] tracking-widest text-center py-2 bg-emerald-950/20 rounded-xl">UNLOCKED</div>
                ) : (
                  <button onClick={() => onIAPPurchase('mafia_friends')} className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-black rounded-2xl text-[11px] uppercase tracking-widest transition-all">
                    Unlock Mafia Role in Friends Mode {mafiaFriendsProduct ? ` - ${mafiaFriendsProduct.price}` : ''}
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Avatar Section (A.H) */}
          <section className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-[0.3em] text-zinc-500 border-b border-zinc-800 pb-2">Identity Archives</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {AVATAR_DATA.map((avatar) => {
                const isUnlocked = userProfile.unlockedAvatars.includes(avatar.url);
                const canAfford = userProfile.ahBalance >= avatar.price;

                return (
                  <div key={avatar.id} className={`group relative p-2 rounded-3xl border-2 transition-all duration-300 ${isUnlocked ? 'border-emerald-900/30 bg-emerald-950/10' : 'border-zinc-800 hover:border-zinc-700 bg-zinc-900'}`}>
                    <div className="relative aspect-square rounded-2xl overflow-hidden mb-3">
                      <img src={avatar.url} alt="avatar" className={`w-full h-full object-cover ${!isUnlocked ? 'grayscale brightness-50' : ''}`} />
                      {isUnlocked && (
                        <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center text-[10px] text-black">
                          <i className="fa-solid fa-check"></i>
                        </div>
                      )}
                    </div>

                    <div className="text-center">
                      {!isUnlocked ? (
                        <button
                          onClick={() => canAfford && onPurchase(avatar.url, avatar.price)}
                          disabled={!canAfford}
                          className={`w-full py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                            canAfford ? 'bg-zinc-100 text-black hover:bg-white' : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
                          }`}
                        >
                          {avatar.price} A.H
                        </button>
                      ) : (
                        <span className="text-[9px] text-zinc-500 uppercase font-black tracking-widest">OWNED</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <div className="mt-4 pt-4 border-t border-zinc-800 flex justify-between items-center">
           <p className="text-[9px] text-zinc-600 uppercase tracking-widest italic">Encrypted transactions via Google Play Secure Gate.</p>
           <button onClick={async () => {
             const owned = await billingService.restorePurchases();
             alert("Restore complete. Owned IDs: " + owned.join(", "));
           }} className="text-[9px] text-zinc-500 hover:text-white uppercase font-black tracking-widest">Restore Purchases</button>
        </div>
      </div>
    </div>
  );
};

export default Store;

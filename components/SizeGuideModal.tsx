import React from 'react';
import { X } from 'lucide-react';

interface SizeGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SizeGuideModal: React.FC<SizeGuideModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose}></div>
      <div className="bg-white p-8 max-w-lg w-full relative shadow-2xl animate-fade-in-up max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-black">
          <X size={24} />
        </button>
        
        <h2 className="text-2xl font-serif mb-6 text-center">Guide des Tailles</h2>
        
        <div className="space-y-8">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest mb-4 border-b pb-2">Vêtements (Femme)</h3>
            <table className="w-full text-sm text-center">
              <thead className="bg-gray-50 text-xs font-bold uppercase text-gray-500">
                <tr>
                  <th className="p-2">Intl</th>
                  <th className="p-2">FR / EU</th>
                  <th className="p-2">IT</th>
                  <th className="p-2">UK</th>
                  <th className="p-2">US</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr><td className="p-2">XS</td><td className="p-2">34</td><td className="p-2">38</td><td className="p-2">6</td><td className="p-2">2</td></tr>
                <tr><td className="p-2">S</td><td className="p-2">36</td><td className="p-2">40</td><td className="p-2">8</td><td className="p-2">4</td></tr>
                <tr><td className="p-2">M</td><td className="p-2">38</td><td className="p-2">42</td><td className="p-2">10</td><td className="p-2">6</td></tr>
                <tr><td className="p-2">L</td><td className="p-2">40</td><td className="p-2">44</td><td className="p-2">12</td><td className="p-2">8</td></tr>
                <tr><td className="p-2">XL</td><td className="p-2">42</td><td className="p-2">46</td><td className="p-2">14</td><td className="p-2">10</td></tr>
              </tbody>
            </table>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest mb-4 border-b pb-2">Chaussures</h3>
            <table className="w-full text-sm text-center">
              <thead className="bg-gray-50 text-xs font-bold uppercase text-gray-500">
                <tr>
                  <th className="p-2">EU</th>
                  <th className="p-2">UK</th>
                  <th className="p-2">US</th>
                  <th className="p-2">CM</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr><td className="p-2">36</td><td className="p-2">3</td><td className="p-2">5</td><td className="p-2">23</td></tr>
                <tr><td className="p-2">37</td><td className="p-2">4</td><td className="p-2">6</td><td className="p-2">23.5</td></tr>
                <tr><td className="p-2">38</td><td className="p-2">5</td><td className="p-2">7</td><td className="p-2">24</td></tr>
                <tr><td className="p-2">39</td><td className="p-2">6</td><td className="p-2">8</td><td className="p-2">25</td></tr>
                <tr><td className="p-2">40</td><td className="p-2">7</td><td className="p-2">9</td><td className="p-2">25.5</td></tr>
              </tbody>
            </table>
          </div>

          <div className="bg-gray-50 p-4 text-xs text-gray-500 leading-relaxed">
            <span className="font-bold">Note KTH :</span> Pour les articles de luxe vintage (Gucci, etc.), les tailles peuvent varier selon l'époque. Nos fiches produits précisent si l'article "taille grand" ou "taille petit".
          </div>
        </div>
      </div>
    </div>
  );
};
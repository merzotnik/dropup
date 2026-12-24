import { Archive, Flame, Headphones, Package, Sparkles, Trash2, Vault } from 'lucide-react';

// Icons come from Lucide (https://lucide.dev/icons). Add new categories here.
const ICONS = {
  'Комоди та тумби': Archive,
  'Сміттєві відра': Trash2,
  'Мангали та аксесуари': Flame,
  'Прибирання': Sparkles,
  'Сейфи': Vault,
  'Навушники': Headphones,
  'Ящики для зберігання': Package,
};

// Categories without their own icon (e.g. new ones) get a box
export default function CategoryIcon({ category, size = 18 }) {
  const Icon = ICONS[category] ?? Package;
  return <Icon className="category-icon" size={size} strokeWidth={1.75} aria-hidden="true" />;
}

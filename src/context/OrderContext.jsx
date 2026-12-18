import { createContext, useContext, useMemo, useState } from 'react';
import { DISH_SIZES, DISH_TOPPINGS, MENU_ITEMS } from '../data/menuData';

const OrderContext = createContext(null);

export function OrderProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isTrackerOpen, setIsTrackerOpen] = useState(false);
  const [selectedDish, setSelectedDish] = useState(null);

  // Live Order Tracking state
  const [activeOrder, setActiveOrder] = useState(null);
  const [acceptanceStatus, setAcceptanceStatus] = useState('accepted');
  const [orderStage, setOrderStage] = useState(0);

  const addToCart = (dish, options = {}) => {
    const sizeId = options.sizeId || 'medium';
    const toppingIds = [...(options.toppingIds || [])].sort();
    const note = (options.note || '').trim();
    const quantity = Math.max(1, Number(options.quantity) || 1);

    const sizeObj = DISH_SIZES.find((s) => s.id === sizeId) || DISH_SIZES[0];
    const toppingsCost = toppingIds.reduce((sum, id) => {
      const found = DISH_TOPPINGS.find((item) => item.id === id);
      return sum + (found ? found.priceDelta : 0);
    }, 0);

    const unitPrice = dish.price + sizeObj.priceDelta + toppingsCost;
    const cartItemId = `${dish.id}__${sizeId}__${toppingIds.join(',')}__${note}`;

    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.cartItemId === cartItemId
      );
      if (existingIndex >= 0) {
        return prev.map((item, idx) =>
          idx === existingIndex
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          cartItemId,
          dish,
          sizeId,
          toppingIds,
          note,
          unitPrice,
          quantity,
        },
      ];
    });
  };

  const updateQuantity = (cartItemId, delta) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (cartItemId) => {
    setCartItems((prev) =>
      prev.filter((item) => item.cartItemId !== cartItemId)
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const placeOrder = (payload) => {
    const orderRecord = {
      code: payload.mode === 'dine-in' ? '#KIT-108' : '#ZRN-204',
      mode: payload.mode,
      tableNumber: payload.tableNumber,
      customerName: payload.customerName,
      customerPhone: payload.customerPhone,
      neighborhood: payload.neighborhood,
      addressDetails: payload.addressDetails || '',
      paymentLabel: payload.paymentLabel,
      items: payload.items,
      total: payload.total,
      createdAt: Date.now(),
    };

    setActiveOrder(orderRecord);
    setAcceptanceStatus('accepted');
    setOrderStage(0);
    setCartItems([]);
    setIsCheckoutOpen(false);
    setIsTrackerOpen(true);
  };

  const startDemoOrder = (lang, fallbackNeighborhood) => {
    const steak = MENU_ITEMS[2] || MENU_ITEMS[0];
    const latte = MENU_ITEMS[7] || MENU_ITEMS[1];

    setActiveOrder({
      code: '#ZRN-108',
      mode: 'delivery',
      tableNumber: '04',
      customerName: 'Zerin Guest',
      customerPhone: '0750 840 9000',
      neighborhood: fallbackNeighborhood || 'Empire World',
      paymentLabel: 'FIB',
      items: [
        {
          id: steak.id,
          name: steak.name[lang] || steak.name['ku-sorani'],
          quantity: 1,
          lineTotal: steak.price,
        },
        {
          id: latte.id,
          name: latte.name[lang] || latte.name['ku-sorani'],
          quantity: 1,
          lineTotal: latte.price,
        },
      ],
      total: steak.price + latte.price + 2500,
      createdAt: Date.now(),
    });
    setAcceptanceStatus('accepted');
    setOrderStage(1);
  };

  const advanceDemoStage = () => {
    setAcceptanceStatus('accepted');
    setOrderStage((prev) => (prev + 1) % 4);
  };

  const totalCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const subtotal = useMemo(
    () =>
      cartItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cartItems]
  );

  const value = {
    cartItems,
    isCheckoutOpen,
    setIsCheckoutOpen,
    isTrackerOpen,
    setIsTrackerOpen,
    selectedDish,
    setSelectedDish,
    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
    placeOrder,
    activeOrder,
    acceptanceStatus,
    setAcceptanceStatus,
    orderStage,
    setOrderStage,
    startDemoOrder,
    advanceDemoStage,
    totalCount,
    subtotal,
  };

  return (
    <OrderContext.Provider value={value}>{children}</OrderContext.Provider>
  );
}

export function useOrder() {
  const ctx = useContext(OrderContext);
  if (!ctx) {
    throw new Error('useOrder must be used inside an OrderProvider');
  }
  return ctx;
}

import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore'
import type { CartItem, Order, Product } from './cartovaTypes'
import { auth, db } from './firebase'

const productsCollection = collection(db, 'cartovaProducts')

export function listenProducts(onData: (items: Product[]) => void, onError?: (error: Error) => void): Unsubscribe {
  return onSnapshot(productsCollection, snapshot => {
    onData(snapshot.docs.map(item => item.data() as Product))
  }, onError)
}

export async function seedProductsIfEmpty(seed: Product[]) {
  const snapshot = await getDocs(productsCollection)
  if (!snapshot.empty || auth.currentUser?.email !== 'contact.devchaitanya@gmail.com') return false
  const batch = writeBatch(db)
  seed.forEach(product => batch.set(doc(productsCollection, product.id), cleanProduct(product)))
  await batch.commit()
  return true
}

export async function syncProducts(previous: Product[], next: Product[]) {
  if (auth.currentUser?.email !== 'contact.devchaitanya@gmail.com') return
  const batch = writeBatch(db)
  const nextIds = new Set(next.map(product => product.id))
  next.forEach(product => batch.set(doc(productsCollection, product.id), cleanProduct(product)))
  previous.filter(product => !nextIds.has(product.id)).forEach(product => batch.delete(doc(productsCollection, product.id)))
  await batch.commit()
}

function userCollection(uid: string, name: 'cart' | 'wishlist') {
  return collection(db, 'cartovaUsers', uid, name)
}

export function listenCart(uid: string, onData: (items: CartItem[]) => void, onError?: (error: Error) => void): Unsubscribe {
  return onSnapshot(userCollection(uid, 'cart'), snapshot => {
    onData(snapshot.docs.map(item => item.data() as CartItem))
  }, onError)
}

export function listenWishlist(uid: string, onData: (ids: string[]) => void, onError?: (error: Error) => void): Unsubscribe {
  return onSnapshot(userCollection(uid, 'wishlist'), snapshot => {
    onData(snapshot.docs.map(item => item.id))
  }, onError)
}

export function listenOrders(uid: string, onData: (items: Order[]) => void, onError?: (error: Error) => void): Unsubscribe {
  const orders = query(collection(db, 'cartovaOrders'), where('userId', '==', uid))
  return onSnapshot(orders, snapshot => {
    onData(snapshot.docs.map(item => item.data() as Order).sort((a, b) => b.date.localeCompare(a.date)))
  }, onError)
}

export async function saveCartItem(uid: string, item: CartItem) {
  await setDoc(doc(userCollection(uid, 'cart'), item.id), item)
}

export async function removeCartItem(uid: string, itemId: string) {
  await deleteDoc(doc(userCollection(uid, 'cart'), itemId))
}

export async function clearCartItems(uid: string, items: CartItem[]) {
  const batch = writeBatch(db)
  items.forEach(item => batch.delete(doc(userCollection(uid, 'cart'), item.id)))
  if (items.length) await batch.commit()
}

export async function saveWishlistItem(uid: string, productId: string) {
  await setDoc(doc(userCollection(uid, 'wishlist'), productId), { productId, addedAt: Date.now() })
}

export async function removeWishlistItem(uid: string, productId: string) {
  await deleteDoc(doc(userCollection(uid, 'wishlist'), productId))
}

export async function saveOrder(order: Order) {
  if (!order.userId) throw new Error('A signed-in user is required to save an order.')
  await setDoc(doc(db, 'cartovaOrders', order.id), order)
}

export async function updateOrderStatus(orderId: string, status: string) {
  await updateDoc(doc(db, 'cartovaOrders', orderId), { status })
}

export async function migrateLegacyUserData(uid: string) {
  const oldCart = readLegacy<CartItem[]>('cartova_cart', [])
  const oldWishlist = readLegacy<string[]>('cartova_wishlist', [])
  const oldOrders = readLegacy<Order[]>('cartova_orders', [])
  const [cartSnapshot, wishlistSnapshot, orderSnapshot] = await Promise.all([
    getDocs(userCollection(uid, 'cart')),
    getDocs(userCollection(uid, 'wishlist')),
    getDocs(query(collection(db, 'cartovaOrders'), where('userId', '==', uid))),
  ])

  if (cartSnapshot.empty && oldCart.length) {
    const batch = writeBatch(db)
    oldCart.forEach(item => batch.set(doc(userCollection(uid, 'cart'), item.id), item))
    await batch.commit()
  }
  if (wishlistSnapshot.empty && oldWishlist.length) {
    const batch = writeBatch(db)
    oldWishlist.forEach(productId => batch.set(doc(userCollection(uid, 'wishlist'), productId), { productId, addedAt: Date.now() }))
    await batch.commit()
  }
  if (orderSnapshot.empty && oldOrders.length) {
    const batch = writeBatch(db)
    oldOrders.forEach(order => batch.set(doc(db, 'cartovaOrders', order.id), { ...order, userId: uid }))
    await batch.commit()
  }

  localStorage.removeItem('cartova_cart')
  localStorage.removeItem('cartova_wishlist')
  localStorage.removeItem('cartova_orders')
  localStorage.removeItem('cartova_products')
}

function readLegacy<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) as T : fallback
  } catch {
    return fallback
  }
}

function cleanProduct(product: Product): Product {
  return Object.fromEntries(Object.entries(product).filter(([, value]) => value !== undefined)) as Product
}

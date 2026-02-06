"use strict";
/**
 * Enumération des rôles utilisateur dans le système.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.MenuCategory = exports.TableStatus = exports.OrderStatus = exports.UserRole = void 0;
var UserRole;
(function (UserRole) {
    UserRole["ADMIN"] = "Admin";
    UserRole["OWNER"] = "Owner";
    UserRole["MANAGER"] = "Manager";
    UserRole["KITCHEN"] = "Kitchen";
    UserRole["STAFF_BAR"] = "Staff_bar";
    UserRole["STAFF_SALLE"] = "Staff_salle";
    UserRole["CLIENT"] = "Client";
})(UserRole || (exports.UserRole = UserRole = {}));
/**
 * Statuts possibles d'une commande
 */
var OrderStatus;
(function (OrderStatus) {
    OrderStatus["PENDING"] = "pending";
    OrderStatus["PREPARING"] = "preparing";
    OrderStatus["READY"] = "ready";
    OrderStatus["SERVED"] = "served";
    OrderStatus["PAID"] = "paid";
    OrderStatus["CANCELLED"] = "cancelled"; // Annulée
})(OrderStatus || (exports.OrderStatus = OrderStatus = {}));
/**
 * Statuts possibles d'une table
 */
var TableStatus;
(function (TableStatus) {
    TableStatus["AVAILABLE"] = "available";
    TableStatus["OCCUPIED"] = "occupied";
    TableStatus["RESERVED"] = "reserved"; // Réservée
})(TableStatus || (exports.TableStatus = TableStatus = {}));
/**
 * Catégories de plats
 */
var MenuCategory;
(function (MenuCategory) {
    MenuCategory["ENTREE"] = "entree";
    MenuCategory["PLAT"] = "plat";
    MenuCategory["DESSERT"] = "dessert";
    MenuCategory["BOISSON"] = "boisson";
    MenuCategory["APERITIF"] = "aperitif";
    MenuCategory["VIN"] = "vin";
    MenuCategory["BIERE"] = "biere";
    MenuCategory["ALCOOL"] = "alcool";
})(MenuCategory || (exports.MenuCategory = MenuCategory = {}));

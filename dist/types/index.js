"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TableStaus = exports.OrderStatus = exports.UserRole = void 0;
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
var OrderStatus;
(function (OrderStatus) {
    OrderStatus["PENDING"] = "Pending";
    OrderStatus["PREPARING"] = "Preparing";
    OrderStatus["READY"] = "Ready";
    OrderStatus["SERVED"] = "Served";
    OrderStatus["PAID"] = "Paid";
    OrderStatus["CANCELLED"] = "Cancelled";
})(OrderStatus || (exports.OrderStatus = OrderStatus = {}));
var TableStaus;
(function (TableStaus) {
    TableStaus["AVAILABLE"] = "Available";
    TableStaus["OCCUPIED"] = "Occupied";
    TableStaus["RESERVED"] = "Reserved";
})(TableStaus || (exports.TableStaus = TableStaus = {}));

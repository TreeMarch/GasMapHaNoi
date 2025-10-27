function getStatusClass(status) {
  switch (status) {
    case "active":
      return "text-green-600 bg-green-100 px-2 py-1 rounded-full text-xs font-medium uppercase";
    case "inactive":
      return "text-orange-600 bg-orange-100 px-2 py-1 rounded-full text-xs font-medium uppercase";
    case "maintenance":
      return "text-blue-600 bg-blue-100 px-2 py-1 rounded-full text-xs font-medium uppercase";
    case "closed":
      return "text-red-600 bg-red-100 px-2 py-1 rounded-full text-xs font-medium uppercase";
    default:
      return "text-gray-600 bg-gray-100 px-2 py-1 rounded-full text-xs font-medium uppercase";
  }
}

module.exports = { getStatusClass };

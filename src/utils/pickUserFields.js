export function pickUserFields(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    address: user.address
  };
}

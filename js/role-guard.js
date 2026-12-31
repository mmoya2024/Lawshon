// LASHAWN ACADEMY - OFFICE ADMIN ROLE GUARD
(function () {
  'use strict';
  const DB = window.LashawnDB;

  window.requireAdminAccess = async function () {
    if (!DB) { window.location.replace('login.html'); return false; }
    try {
      const { data: { session }, error } = await DB.auth.getSession();
      if (error || !session || !session.user) {
        window.location.replace('login.html'); return false;
      }
      const { data: staff, error: staffError } = await DB.from('staff')
        .select('id,role,is_active').eq('auth_user_id', session.user.id).maybeSingle();
      if (staffError || !staff || staff.is_active !== true) {
        await DB.auth.signOut(); window.location.replace('login.html'); return false;
      }
      const role = String(staff.role || '').toUpperCase();
      if (role === 'SUPER_ADMIN') { window.location.replace('super-admin.html'); return false; }
      const allowed = ['ADMIN','BRANCH_MANAGER','RECEPTIONIST','FINANCE','INSTRUCTOR',
        'PRINTING_OPERATOR','COMPUTER_TRAINER','AUDITOR','STAFF'];
      if (!allowed.includes(role)) {
        await DB.auth.signOut();
        alert('You do not have Office Admin access.');
        window.location.replace('login.html'); return false;
      }
      window.__lashawnStaff = staff;
      return true;
    } catch (e) {
      console.error('Office Admin authentication error:', e);
      window.location.replace('login.html'); return false;
    }
  };

  window.logoutAdmin = async function () {
    try { if (DB) await DB.auth.signOut(); } catch (e) { console.error(e); }
    window.location.replace('login.html');
  };
})();

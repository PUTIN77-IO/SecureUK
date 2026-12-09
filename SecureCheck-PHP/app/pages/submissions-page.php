<?php
$configuredPassword = securecheck_config()['admin_password'];
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Stored submissions — SecureCheck</title>
  <link rel="stylesheet" href="/assets/css/site.css">
</head>
<body>
<?php if (!securecheck_is_admin_authenticated()): ?>
  <main class="mx-auto max-w-md px-5 py-24">
    <form action="/api/admin/login" method="post" class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 class="text-2xl font-bold text-slate-950">SecureCheck submissions</h1>
      <?php if ($configuredPassword === ''): ?>
        <p class="mt-2 text-sm text-red-700">Administrator sign-in is not configured on this server.</p>
      <?php else: ?>
        <p class="mt-2 text-sm text-slate-600">Enter the private administrator password.</p>
        <label class="mt-5 block text-sm font-semibold text-slate-900">
          Password
          <input name="password" type="password" autocomplete="current-password" class="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3" required>
        </label>
        <button type="submit" class="mt-5 w-full rounded-xl bg-blue-700 px-4 py-3 font-semibold text-white">Sign in</button>
      <?php endif; ?>
    </form>
  </main>
<?php else: ?>
  <?php
  try {
      $submissions = securecheck_list_submissions();
  } catch (Throwable $error) {
      error_log('SecureCheck submissions page failed: ' . $error->getMessage());
      http_response_code(503);
      $submissions = null;
  }
  ?>
  <main class="mx-auto max-w-7xl px-5 py-12">
    <div class="flex items-end justify-between gap-4">
      <div>
        <p class="text-xs font-bold uppercase tracking-widest text-blue-700">Private storage</p>
        <h1 class="mt-2 text-3xl font-bold text-slate-950">Stored submissions</h1>
      </div>
      <?php if (is_array($submissions)): ?>
        <p class="text-sm text-slate-500"><?= count($submissions) ?> record(s)</p>
      <?php endif; ?>
    </div>
    <?php if (!is_array($submissions)): ?>
      <p class="mt-8 rounded-xl bg-red-50 p-4 text-sm text-red-800">Stored submissions could not be loaded. Check the server configuration and database permissions.</p>
    <?php else: ?>
      <div class="mt-8 overflow-x-auto rounded-2xl border border-slate-200">
        <table class="w-full min-w-[1000px] border-collapse text-left text-sm">
          <thead class="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th class="border-b px-4 py-3">Reference</th>
              <th class="border-b px-4 py-3">Stored</th>
              <th class="border-b px-4 py-3">Checked</th>
              <th class="border-b px-4 py-3">Tool</th>
              <th class="border-b px-4 py-3">Phone</th>
              <th class="border-b px-4 py-3">Email</th>
              <th class="border-b px-4 py-3">Lottery</th>
              <th class="border-b px-4 py-3">Finance</th>
              <th class="border-b px-4 py-3">Consent</th>
            </tr>
          </thead>
          <tbody>
            <?php foreach ($submissions as $submission): ?>
              <tr class="align-top">
                <td class="border-b px-4 py-3 font-mono text-xs"><?= securecheck_escape($submission['reference']) ?></td>
                <td class="border-b px-4 py-3"><?= securecheck_escape($submission['createdAt']) ?></td>
                <td class="border-b px-4 py-3"><?= securecheck_escape($submission['checkedAt']) ?></td>
                <td class="border-b px-4 py-3"><?= securecheck_escape($submission['tool']) ?></td>
                <td class="border-b px-4 py-3"><?= securecheck_escape($submission['phone'] ?: '-') ?></td>
                <td class="border-b px-4 py-3"><?= securecheck_escape($submission['email'] ?: '-') ?></td>
                <td class="border-b px-4 py-3">
                  <?php if ($submission['lotteryProvider']): ?>
                    <?= securecheck_escape($submission['lotteryProvider']) ?> /
                    <?= securecheck_escape($submission['lotteryDrawDate']) ?> /
                    <?= securecheck_escape($submission['lotteryTicket']) ?>
                  <?php else: ?>
                    -
                  <?php endif; ?>
                </td>
                <td class="border-b px-4 py-3">
                  <?php if ($submission['financeMfa']): ?>
                    MFA: <?= securecheck_escape($submission['financeMfa']) ?>;
                    Alerts: <?= securecheck_escape($submission['financeAlerts']) ?>;
                    Bank: <?= securecheck_escape($submission['financeFreeze']) ?>
                  <?php else: ?>
                    -
                  <?php endif; ?>
                </td>
                <td class="border-b px-4 py-3"><?= (int) $submission['consent'] === 1 ? 'Yes' : 'No' ?></td>
              </tr>
            <?php endforeach; ?>
            <?php if ($submissions === []): ?>
              <tr><td colspan="9" class="px-4 py-10 text-center text-slate-500">No submissions stored yet.</td></tr>
            <?php endif; ?>
          </tbody>
        </table>
      </div>
    <?php endif; ?>
  </main>
<?php endif; ?>
</body>
</html>

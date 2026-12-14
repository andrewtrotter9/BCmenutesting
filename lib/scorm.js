/* SCORM 2004 bridge: bookmark (location), completion when every template has been visited, session time. Silent when no LMS. */
(function () {
  function findAPI(w) { for (let i = 0; w && i < 10; i++) { try { if (w.API_1484_11) return w.API_1484_11; } catch (e) {} if (w.parent === w) break; w = w.parent; } return null; }
  const api = findAPI(window) || (window.opener && findAPI(window.opener));
  const t0 = Date.now(); let open = false;
  const S = window.SCORM = {
    api, get: (k) => { try { return api ? api.GetValue(k) : ''; } catch (e) { return ''; } },
    set: (k, v) => { try { if (api) api.SetValue(k, String(v)); } catch (e) {} },
    commit: () => { try { if (api) api.Commit(''); } catch (e) {} },
    start() {
      if (!api || open) return; api.Initialize(''); open = true;
      if (S.get('cmi.completion_status') !== 'completed') S.set('cmi.completion_status', 'incomplete');
      S.commit();
    },
    bookmark: () => S.get('cmi.location'),
    visited() { try { return JSON.parse(S.get('cmi.suspend_data') || '[]'); } catch (e) { return []; } },
    track(id, all) {
      if (!api) return;
      const v = S.visited(); if (!v.includes(id)) v.push(id);
      S.set('cmi.location', id); S.set('cmi.suspend_data', JSON.stringify(v));
      S.set('cmi.progress_measure', (Math.min(v.length, all.length) / all.length).toFixed(2));
      if (all.every(x => v.includes(x))) { S.set('cmi.completion_status', 'completed'); S.set('cmi.success_status', 'passed'); }
      S.commit();
    },
    finish() {
      if (!api || S.done) return; S.done = true;
      const s = Math.round((Date.now() - t0) / 1000);
      S.set('cmi.session_time', `PT${Math.floor(s / 3600)}H${Math.floor(s / 60) % 60}M${s % 60}S`);
      S.set('cmi.exit', S.get('cmi.completion_status') === 'completed' ? 'normal' : 'suspend');
      S.commit(); try { api.Terminate(''); } catch (e) {}
    }
  };
  S.start();
  addEventListener('pagehide', S.finish); addEventListener('beforeunload', S.finish);
})();

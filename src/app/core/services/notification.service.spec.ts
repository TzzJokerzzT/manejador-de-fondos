import { TestBed, fakeAsync, tick, discardPeriodicTasks } from '@angular/core/testing';
import { NotificationService, NotificationMessage } from './notification.service';

describe('NotificationService', () => {
  let service: NotificationService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [NotificationService]
    });
    service = TestBed.inject(NotificationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Initial state', () => {
    it('should have empty notifications initially', (done) => {
      service.notifications$.subscribe(notifications => {
        expect(notifications).toEqual([]);
        done();
      });
    });
  });

  describe('sendNotification()', () => {
    it('should send subscription notification via email', fakeAsync(() => {
      let result: boolean | undefined;
      
      service.sendNotification('email', 'Test Fund', 'suscripcion').subscribe(r => {
        result = r;
      });
      
      tick(300);
      
      expect(result).toBe(true);
      
      // Flush remaining timers (auto-remove setTimeout)
      tick(5000);
    }));

    it('should send subscription notification via sms', fakeAsync(() => {
      let result: boolean | undefined;
      
      service.sendNotification('sms', 'Test Fund', 'suscripcion').subscribe(r => {
        result = r;
      });
      
      tick(300);
      
      expect(result).toBe(true);
      
      // Flush remaining timers (auto-remove setTimeout)
      tick(5000);
    }));

    it('should send cancellation notification', fakeAsync(() => {
      let result: boolean | undefined;
      
      service.sendNotification('email', 'Test Fund', 'cancelacion').subscribe(r => {
        result = r;
      });
      
      tick(300);
      
      expect(result).toBe(true);
      
      // Flush remaining timers (auto-remove setTimeout)
      tick(5000);
    }));

    it('should add notification message for subscription', fakeAsync(() => {
      let notifications: NotificationMessage[] = [];
      service.notifications$.subscribe(n => notifications = n);
      
      service.sendNotification('email', 'Test Fund', 'suscripcion').subscribe();
      tick(300);
      
      expect(notifications.length).toBe(1);
      expect(notifications[0].mensaje).toContain('suscripción');
      expect(notifications[0].mensaje).toContain('EMAIL');
      expect(notifications[0].mensaje).toContain('Test Fund');
      
      // Flush remaining timers (auto-remove setTimeout)
      tick(5000);
    }));

    it('should add notification message for cancellation', fakeAsync(() => {
      let notifications: NotificationMessage[] = [];
      service.notifications$.subscribe(n => notifications = n);
      
      service.sendNotification('sms', 'Test Fund', 'cancelacion').subscribe();
      tick(300);
      
      expect(notifications.length).toBe(1);
      expect(notifications[0].mensaje).toContain('cancelación');
      expect(notifications[0].mensaje).toContain('SMS');
      
      // Flush remaining timers (auto-remove setTimeout)
      tick(5000);
    }));

    it('should have delay of 300ms', fakeAsync(() => {
      let completed = false;
      
      service.sendNotification('email', 'Test Fund', 'suscripcion').subscribe(() => {
        completed = true;
      });
      
      tick(200);
      expect(completed).toBe(false);
      
      tick(100);
      expect(completed).toBe(true);
      
      // Flush remaining timers (auto-remove setTimeout)
      tick(5000);
    }));
  });

  describe('addNotification()', () => {
    it('should add success notification', fakeAsync(() => {
      let notifications: NotificationMessage[] = [];
      service.notifications$.subscribe(n => notifications = n);
      
      service.addNotification('success', 'Test message');
      
      expect(notifications.length).toBe(1);
      expect(notifications[0].tipo).toBe('success');
      expect(notifications[0].mensaje).toBe('Test message');
      
      // Flush remaining timers (auto-remove setTimeout)
      tick(5000);
    }));

    it('should add error notification', fakeAsync(() => {
      let notifications: NotificationMessage[] = [];
      service.notifications$.subscribe(n => notifications = n);
      
      service.addNotification('error', 'Error message');
      
      expect(notifications.length).toBe(1);
      expect(notifications[0].tipo).toBe('error');
      
      // Flush remaining timers (auto-remove setTimeout)
      tick(5000);
    }));

    it('should add info notification', fakeAsync(() => {
      let notifications: NotificationMessage[] = [];
      service.notifications$.subscribe(n => notifications = n);
      
      service.addNotification('info', 'Info message');
      
      expect(notifications.length).toBe(1);
      expect(notifications[0].tipo).toBe('info');
      
      // Flush remaining timers (auto-remove setTimeout)
      tick(5000);
    }));

    it('should generate unique id with NOTIF prefix', fakeAsync(() => {
      // Add delay between notifications to ensure different timestamps
      service.addNotification('success', 'Message 1');
      tick(1); // Small delay to get different timestamp
      service.addNotification('success', 'Message 2');
      
      let notifications: NotificationMessage[] = [];
      service.notifications$.subscribe(n => notifications = n);
      
      expect(notifications[0].id).toMatch(/^NOTIF-/);
      expect(notifications[1].id).toMatch(/^NOTIF-/);
      expect(notifications[0].id).not.toBe(notifications[1].id);
      
      // Flush remaining timers (auto-remove setTimeout)
      tick(5000);
    }));

    it('should set timestamp to current date', fakeAsync(() => {
      const before = new Date();
      service.addNotification('success', 'Test');
      const after = new Date();
      
      let notifications: NotificationMessage[] = [];
      service.notifications$.subscribe(n => notifications = n);
      
      expect(notifications[0].timestamp.getTime()).toBeGreaterThanOrEqual(before.getTime());
      expect(notifications[0].timestamp.getTime()).toBeLessThanOrEqual(after.getTime());
      
      // Flush remaining timers (auto-remove setTimeout)
      tick(5000);
    }));

    it('should add new notifications at the beginning', fakeAsync(() => {
      service.addNotification('success', 'First');
      service.addNotification('success', 'Second');
      
      let notifications: NotificationMessage[] = [];
      service.notifications$.subscribe(n => notifications = n);
      
      expect(notifications[0].mensaje).toBe('Second');
      expect(notifications[1].mensaje).toBe('First');
      
      // Flush remaining timers (auto-remove setTimeout)
      tick(5000);
    }));

    it('should auto-remove notification after 5 seconds', fakeAsync(() => {
      let notifications: NotificationMessage[] = [];
      service.notifications$.subscribe(n => notifications = n);
      
      service.addNotification('success', 'Test');
      expect(notifications.length).toBe(1);
      
      tick(5000);
      expect(notifications.length).toBe(0);
    }));
  });

  describe('removeNotification()', () => {
    it('should remove notification by id', fakeAsync(() => {
      service.addNotification('success', 'Test');
      
      let notifications: NotificationMessage[] = [];
      service.notifications$.subscribe(n => notifications = n);
      
      const id = notifications[0].id;
      service.removeNotification(id);
      
      expect(notifications.length).toBe(0);
      
      // The setTimeout from addNotification is still in the queue
      // even though we removed the notification, so we need to flush it
      tick(5000);
    }));

    it('should only remove specified notification', fakeAsync(() => {
      service.addNotification('success', 'First');
      tick(1); // Ensure different IDs
      service.addNotification('success', 'Second');
      
      let notifications: NotificationMessage[] = [];
      service.notifications$.subscribe(n => notifications = n);
      
      const idToRemove = notifications[1].id; // Remove 'First'
      service.removeNotification(idToRemove);
      
      expect(notifications.length).toBe(1);
      expect(notifications[0].mensaje).toBe('Second');
      
      // Flush remaining timers (auto-remove setTimeout)
      tick(5000);
    }));

    it('should handle non-existent id gracefully', fakeAsync(() => {
      service.addNotification('success', 'Test');
      
      let notifications: NotificationMessage[] = [];
      service.notifications$.subscribe(n => notifications = n);
      
      service.removeNotification('non-existent-id');
      
      expect(notifications.length).toBe(1);
      
      // Flush remaining timers (auto-remove setTimeout)
      tick(5000);
    }));
  });

  describe('clearAll()', () => {
    it('should remove all notifications', fakeAsync(() => {
      service.addNotification('success', 'First');
      service.addNotification('error', 'Second');
      service.addNotification('info', 'Third');
      
      let notifications: NotificationMessage[] = [];
      service.notifications$.subscribe(n => notifications = n);
      
      expect(notifications.length).toBe(3);
      
      service.clearAll();
      
      expect(notifications.length).toBe(0);
      
      // Flush remaining timers (auto-remove setTimeout still running for cleared notifications)
      tick(5000);
    }));

    it('should work when already empty', () => {
      let notifications: NotificationMessage[] = [];
      service.notifications$.subscribe(n => notifications = n);
      
      service.clearAll();
      
      expect(notifications.length).toBe(0);
    });
  });
});

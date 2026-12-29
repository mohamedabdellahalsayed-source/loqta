<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ResetPasswordNotification extends Notification
{
    use Queueable;

    public function __construct(private readonly string $token) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $url = rtrim(config('app.frontend_url'), '/').'/reset-password?token='.urlencode($this->token).'&email='.urlencode($notifiable->getEmailForPasswordReset());

        return (new MailMessage)
            ->subject('إعادة تعيين كلمة المرور')
            ->greeting('أهلاً بك')
            ->line('وصلنا طلب لإعادة تعيين كلمة المرور لحسابك.')
            ->action('تعيين كلمة مرور جديدة', $url)
            ->line('الرابط صالح لمدة 60 دقيقة. إذا لم تطلب إعادة التعيين، تجاهل هذه الرسالة.');
    }
}

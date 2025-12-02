package com.ecommerce.closetculture.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import com.ecommerce.closetculture.model.Order;
import com.ecommerce.closetculture.model.OrderItem;

@Service
public class EmailService {

    @Value("${spring.mail.username}")
    private String email;

    @Autowired
    private JavaMailSender mailSender;

    // ------ for forget password ----------------------

    public void sendPasswordMail(String to, String subject, String body) {

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(email);
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);

            mailSender.send(message);
        } catch (MailException err) {
            throw new RuntimeException();
        }

        System.out.println("Email send successfully :)");
    }

    // ------ Order mail ------------------------------------------------

    public void sendOrderMail(String to, String subject, Order order) {

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(email);
            message.setTo(to);
            message.setSubject(subject);
            message.setText(ConvertOrderToString(order));

            mailSender.send(message);
        } catch (MailException err) {
            throw new RuntimeException();
        }

        System.out.println("Email send successfully :)");
    }

    // ------ convert Order to string method ----------------------------------

    private String ConvertOrderToString(Order order) {

        String orderDetails = "Hey..!" + order.getBuyerName()
                + "\nYour Order successfully placed"
                + "\n\n\nYour Order Details:"
                + "\nOrder Id: " + order.getOrdId()
                + "\nOrder at: " + order.getOrdAt()
                + "\ndelivery time: " + order.getDeliveryAt()
                + "\n\nOrdered Items: ";

        for (OrderItem item : order.getOrderItems()) {
            orderDetails += "\nYour Product name:" + item.getStock().getCollection().getCollname();
            orderDetails += "\nYour Product quantity:" + item.getQuantity();
            orderDetails += "\nYour Product price:" + item.getStock().getPrice();
            orderDetails += "\n--------------------------------------------------\n";
        }
        orderDetails += "\nTotal Price:" + order.getPrice();

        orderDetails += "\n\nThank You for your Purchase!!\nvisit again\n\t-By Closet culture Team";

        return orderDetails;
    }

}

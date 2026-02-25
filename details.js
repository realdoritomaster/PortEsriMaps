class Details {
    constructor(properties) {
        this.properties = {
            title: properties.title,
            imgUrl: properties.imgUrl
        }
        
        Details.display();
    }
    static isCreated = false;
    
    static display() {
        
        $("#details").append([
            '<div class="details"><div/>'
        ]);
        this.isCreated = true;
    }

    update(data) {
        document.getElementById("details").innerHTML = '<div class="details"> <h1>' + data.title + '<h1/> <div/>';
    }

    close() {
        document.getElementById("details").innerHTML = "";
    }
}